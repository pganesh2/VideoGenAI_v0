// Test script to verify video generation API
const baseUrl = 'http://localhost:5000';

async function testVideoGeneration() {
  try {
    console.log('Testing video generation API...\n');
    
    // First, let's test if the API endpoint is accessible
    const testData = {
      prompt: "A golden retriever puppy playing in the snow",
      duration: 5,
      style: "realistic"
    };
    
    console.log('Sending request to /api/video-generations with:', testData);
    
    const response = await fetch(`${baseUrl}/api/video-generations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testData),
      credentials: 'include'
    });
    
    console.log('Response status:', response.status);
    
    if (!response.ok) {
      const error = await response.text();
      console.log('Error response:', error);
      
      if (response.status === 401) {
        console.log('\n❌ Authentication required. The user needs to be logged in to generate videos.');
      }
    } else {
      const result = await response.json();
      console.log('Success! Video generation started:', result);
      
      // Poll for status
      if (result.id) {
        console.log('\nPolling for video generation status...');
        let attempts = 0;
        const maxAttempts = 12; // 1 minute
        
        while (attempts < maxAttempts) {
          await new Promise(resolve => setTimeout(resolve, 5000));
          
          const statusResponse = await fetch(`${baseUrl}/api/video-generations/${result.id}`);
          if (statusResponse.ok) {
            const video = await statusResponse.json();
            console.log(`Attempt ${attempts + 1}: Status = ${video.status}`);
            
            if (video.status === 'completed') {
              console.log('✅ Video generated successfully!');
              console.log('Video URL:', video.videoUrl);
              break;
            } else if (video.status === 'failed') {
              console.log('❌ Video generation failed:', video.errorMessage);
              break;
            }
          }
          
          attempts++;
        }
      }
    }
    
  } catch (error) {
    console.error('Test failed:', error);
  }
}

// Run the test
testVideoGeneration();