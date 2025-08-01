import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertVideoGenerationSchema } from "@shared/schema";
import { z } from "zod";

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

  const httpServer = createServer(app);
  return httpServer;
}

async function generateVideo(generationId: string) {
  try {
    // Update status to generating
    await storage.updateVideoGeneration(generationId, { status: "generating" });

    const generation = await storage.getVideoGeneration(generationId);
    if (!generation) return;

    // Step 1: Generate image with Leonardo AI
    const imageUrl = await generateImageWithLeonardo(generation.prompt, generation.style);
    await storage.updateVideoGeneration(generationId, { imageUrl });

    // Step 2: Generate video with Hailuo AI
    const videoUrl = await generateVideoWithHailuo(imageUrl, generation.prompt, generation.duration);
    
    // Update with final result
    await storage.updateVideoGeneration(generationId, {
      videoUrl,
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

async function generateImageWithLeonardo(prompt: string, style: string): Promise<string> {
  const leonardoApiKey = process.env.LEONARDO_API_KEY || process.env.LEONARDO_AI_API_KEY || "default_leonardo_key";
  
  try {
    // Leonardo AI API call
    const response = await fetch("https://cloud.leonardo.ai/api/rest/v1/generations", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${leonardoApiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        prompt: `${prompt}, ${style} style, high quality, detailed`,
        num_images: 1,
        width: 1024,
        height: 576,
        guidance_scale: 7,
        model_id: "6bef9f1b-29cb-40c7-b9df-32b51c1f67d3" // Leonardo Creative model
      })
    });

    if (!response.ok) {
      throw new Error(`Leonardo AI API error: ${response.statusText}`);
    }

    const data = await response.json();
    const generationId = data.sdGenerationJob.generationId;

    // Poll for completion
    let attempts = 0;
    const maxAttempts = 30; // 5 minutes max
    
    while (attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 10000)); // Wait 10 seconds
      
      const statusResponse = await fetch(`https://cloud.leonardo.ai/api/rest/v1/generations/${generationId}`, {
        headers: {
          "Authorization": `Bearer ${leonardoApiKey}`
        }
      });

      if (statusResponse.ok) {
        const statusData = await statusResponse.json();
        if (statusData.generations_by_pk.status === "COMPLETE" && statusData.generations_by_pk.generated_images.length > 0) {
          return statusData.generations_by_pk.generated_images[0].url;
        }
      }
      
      attempts++;
    }
    
    throw new Error("Leonardo AI generation timed out");
  } catch (error) {
    console.error("Leonardo AI error:", error);
    throw new Error(`Failed to generate image: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

async function generateVideoWithHailuo(imageUrl: string, prompt: string, duration: number): Promise<string> {
  const hailuoApiKey = process.env.HAILUO_API_KEY || process.env.HAILUO_AI_API_KEY || "default_hailuo_key";
  
  try {
    // Hailuo AI API call
    const response = await fetch("https://api.hailuo.ai/v1/video/generation", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${hailuoApiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        image_url: imageUrl,
        prompt: prompt,
        duration: duration,
        aspect_ratio: "16:9",
        quality: "high"
      })
    });

    if (!response.ok) {
      throw new Error(`Hailuo AI API error: ${response.statusText}`);
    }

    const data = await response.json();
    const taskId = data.task_id;

    // Poll for completion
    let attempts = 0;
    const maxAttempts = 60; // 10 minutes max
    
    while (attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 10000)); // Wait 10 seconds
      
      const statusResponse = await fetch(`https://api.hailuo.ai/v1/video/generation/${taskId}`, {
        headers: {
          "Authorization": `Bearer ${hailuoApiKey}`
        }
      });

      if (statusResponse.ok) {
        const statusData = await statusResponse.json();
        if (statusData.status === "completed" && statusData.video_url) {
          return statusData.video_url;
        }
        if (statusData.status === "failed") {
          throw new Error("Hailuo AI generation failed");
        }
      }
      
      attempts++;
    }
    
    throw new Error("Hailuo AI generation timed out");
  } catch (error) {
    console.error("Hailuo AI error:", error);
    throw new Error(`Failed to generate video: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}
