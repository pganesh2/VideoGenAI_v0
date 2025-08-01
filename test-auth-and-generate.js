// Test script to check authentication and video generation
const baseUrl = 'http://localhost:5000';

async function testAuthAndGenerate() {
  try {
    // First check if we're authenticated
    console.log('1. Checking authentication status...');
    const authResponse = await fetch(`${baseUrl}/api/auth/user`, {
      credentials: 'include'
    });
    
    console.log('Auth status:', authResponse.status);
    
    if (authResponse.ok) {
      const user = await authResponse.json();
      console.log('✅ Authenticated as:', user.email || user.username || 'User');
      console.log('User details:', {
        id: user.id,
        videosCreated: user.videosCreated,
        subscriptionTier: user.subscriptionTier
      });
      
      // Now try to generate a video
      console.log('\n2. Attempting to generate video...');
      const videoData = {
        prompt: "A cute panda eating bamboo in a forest",
        duration: 5,
        style: "realistic"
      };
      
      const generateResponse = await fetch(`${baseUrl}/api/video-generations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(videoData),
        credentials: 'include'
      });
      
      console.log('Generate response status:', generateResponse.status);
      
      if (generateResponse.ok) {
        const generation = await generateResponse.json();
        console.log('✅ Video generation started!');
        console.log('Generation details:', generation);
        
        // Check the backend logs for what happens next
        console.log('\n⚠️  Check the server logs above to see if generateVideo() is being called');
        console.log('Look for messages like:');
        console.log('  - "🎬 Starting video generation for ID: ..."');
        console.log('  - "📝 Found generation: ..."');
        console.log('  - "🎥 Starting Veo3 video generation..."');
        
      } else {
        const error = await generateResponse.text();
        console.log('❌ Generation failed:', error);
      }
      
    } else {
      console.log('❌ Not authenticated. Response:', await authResponse.text());
      console.log('\nPlease log in first by visiting the app in your browser');
    }
    
  } catch (error) {
    console.error('Test error:', error);
  }
}

// Run the test
testAuthAndGenerate();