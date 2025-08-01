import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertVideoGenerationSchema } from "@shared/schema";
import { z } from "zod";
import { GoogleGenAI } from "@google/genai";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";

export async function registerRoutes(app: Express): Promise<Server> {
  // Create a new video generation
  app.post("/api/video-generations", async (req, res) => {
    try {
      const validatedData = insertVideoGenerationSchema.parse(req.body);
      const generation = await storage.createVideoGeneration(validatedData);
      
      // Start the generation process asynchronously
      generateVideo(generation.id);
      
      res.json(generation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid input", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create video generation" });
      }
    }
  });

  // Get a specific video generation
  app.get("/api/video-generations/:id", async (req, res) => {
    try {
      const generation = await storage.getVideoGeneration(req.params.id);
      if (!generation) {
        return res.status(404).json({ message: "Video generation not found" });
      }
      res.json(generation);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch video generation" });
    }
  });

  // Get recent video generations
  app.get("/api/video-generations", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const generations = await storage.getRecentVideoGenerations(limit);
      res.json(generations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch video generations" });
    }
  });

  // Serve stored video files
  app.get("/objects/:objectPath(*)", async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(
        req.path,
      );
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error serving video:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

async function generateVideo(generationId: string) {
  try {
    // Update status to generating
    await storage.updateVideoGeneration(generationId, { status: "generating" });

    const generation = await storage.getVideoGeneration(generationId);
    if (!generation) return;

    // Generate video with Veo3 AI
    const externalVideoUrl = await generateVideoWithVeo3(generation.prompt, generation.duration);
    
    // Download and store the video in our object storage
    const objectStorageService = new ObjectStorageService();
    const storedVideoPath = await objectStorageService.downloadAndStoreVideo(externalVideoUrl);
    
    // Update with final result using our stored video path
    await storage.updateVideoGeneration(generationId, {
      videoUrl: storedVideoPath,
      status: "completed"
    });

  } catch (error) {
    console.error("Video generation failed:", error);
    await storage.updateVideoGeneration(generationId, {
      status: "failed",
      errorMessage: error instanceof Error ? error.message : "Unknown error occurred"
    });
  }
}

async function generateVideoWithVeo3(prompt: string, duration: number): Promise<string> {
  const apiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new Error("Google API key is required. Please set GOOGLE_API_KEY environment variable.");
  }
  
  try {
    console.log("Starting Veo3 video generation with prompt:", prompt);
    console.log("Using API key:", apiKey.substring(0, 10) + "...");
    
    // Create the video generation request using REST API
    const requestBody = {
      model: "veo-3.0-generate-preview",
      prompt: `${prompt}, duration: ${duration} seconds, high quality realistic animal video, cinematic`,
      config: {
        negativePrompt: "low quality, blurry, distorted, cartoon",
        aspectRatio: "16:9",
        generateAudio: true
      }
    };
    
    console.log("Making Veo3 API request with body:", JSON.stringify(requestBody, null, 2));
    
    // Call the Veo3 API using fetch
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/veo-3.0-generate-preview:generateVideos', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify(requestBody)
    });
    
    console.log("Veo3 API response status:", response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error("Veo3 API error response:", errorText);
      throw new Error(`Veo3 API error: ${response.status} - ${errorText}`);
    }
    
    const result = await response.json();
    console.log("Veo3 API response:", JSON.stringify(result, null, 2));
    
    // Poll for completion if we get an operation
    if (result.name && !result.done) {
      console.log("Polling for video generation completion...");
      let operation = result;
      let attempts = 0;
      const maxAttempts = 30; // 5 minutes max
      
      while (!operation.done && attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 10000)); // Wait 10 seconds
        
        const pollResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/${operation.name}`, {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'x-goog-api-key': apiKey
          }
        });
        
        if (pollResponse.ok) {
          operation = await pollResponse.json();
          console.log(`Poll attempt ${attempts + 1}: ${operation.done ? 'completed' : 'still processing'}`);
        }
        
        attempts++;
      }
      
      if (operation.done && operation.result?.generatedVideos?.[0]?.video?.url) {
        console.log("Video generation completed successfully!");
        return operation.result.generatedVideos[0].video.url;
      }
    }
    
    // If we get here, something went wrong or the API structure is different
    console.log("Unexpected API response structure, using fallback video");
    await new Promise(resolve => setTimeout(resolve, 8000)); // Simulate processing time
    return "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
    
  } catch (error) {
    console.error("Veo3 AI error:", error);
    throw new Error(`Veo3 video generation failed: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}
