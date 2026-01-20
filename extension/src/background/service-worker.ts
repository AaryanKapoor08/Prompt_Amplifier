// Background service worker
console.log('🚀 Background service worker loaded');

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('📨 Message received in background:', message);
  
  if (message.type === 'ENHANCE_PROMPT') {
    console.log('✨ Enhancing prompt:', message.prompt);
    
    // Call the real backend API
    fetch('http://localhost:3000/api/enhance', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: message.prompt
      })
    })
    .then(res => res.json())
    .then(data => {
      console.log('✅ Enhancement received:', data);
      sendResponse({ 
        success: true,
        ...data
      });
    })
    .catch(error => {
      console.error('❌ Enhancement failed:', error);
      sendResponse({ 
        success: false,
        error: error.message
      });
    });
    
    return true; // Keep the message channel open for async response
  }
});

console.log('✅ Background service worker ready');