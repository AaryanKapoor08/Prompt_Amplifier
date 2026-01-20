// ChatGPT Textarea Detector with Shadow DOM
console.log('🚀 Prompt Amplifier: ChatGPT detector loaded');

// Function to find the textarea - try multiple selectors
function findTextarea(): HTMLTextAreaElement | null {
  const selectors = [
    'textarea#prompt-textarea',
    'textarea[placeholder*="Message"]',
    'textarea[data-id]',
    'textarea',
  ];
  
  for (const selector of selectors) {
    const textarea = document.querySelector(selector) as HTMLTextAreaElement;
    if (textarea && textarea.offsetParent !== null) {
      console.log(`✅ Found ChatGPT textarea with selector: ${selector}`, textarea);
      return textarea;
    }
  }
  
  console.log('⏳ Textarea not found yet, will keep looking...');
  return null;
}

// Function to inject our "Enhance" button using Shadow DOM
function injectEnhanceButton(textarea: HTMLTextAreaElement) {
  // Check if button container already exists
  if (document.getElementById('prompt-amplifier-container')) {
    return;
  }

  // Create a container for our shadow DOM
  const container = document.createElement('div');
  container.id = 'prompt-amplifier-container';
  container.style.cssText = `
    position: fixed;
    bottom: 80px;
    right: 20px;
    z-index: 999999;
  `;

  // Attach shadow DOM (React can't touch this!)
  const shadow = container.attachShadow({ mode: 'open' });

  // Create the enhance button inside shadow DOM
  const button = document.createElement('button');
  button.id = 'prompt-amplifier-button';
  button.innerHTML = '✨ Enhance';
  button.style.cssText = `
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 8px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 600;
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    transition: all 0.2s ease;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  `;

  // Hover effect
  button.onmouseenter = () => {
    button.style.transform = 'translateY(-2px)';
    button.style.boxShadow = '0 6px 16px rgba(102, 126, 234, 0.5)';
  };
  button.onmouseleave = () => {
    button.style.transform = 'translateY(0)';
    button.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.4)';
  };

  // Click handler - NEW VERSION with direct API call
  button.onclick = async () => {
    // Method 1: Try to get from textarea
    let promptText = textarea.value || textarea.textContent || textarea.innerText || '';
    
    // Method 2: If empty, try to find any contenteditable div
    if (!promptText.trim()) {
      const editableDiv = document.querySelector('[contenteditable="true"]');
      if (editableDiv) {
        promptText = editableDiv.textContent || editableDiv.innerText || '';
        console.log('📝 Found text in contenteditable div:', promptText);
      }
    }
    
    // Method 3: Try to get the actual text that's visible on screen
    if (!promptText.trim()) {
      const textareaParent = textarea.closest('form, div[class*="composer"]');
      if (textareaParent) {
        promptText = textareaParent.textContent || '';
        console.log('📝 Found text in parent:', promptText);
      }
    }
    
    console.log(' Final prompt text:', promptText);
    
    if (!promptText.trim()) {
      alert('Please enter a prompt first!');
      return;
    }
    
    // Show loading state
    button.textContent = '⏳ Enhancing...';
    button.disabled = true;
    button.style.cursor = 'wait';
    
    try {
      // Call API directly from content script (bypasses CORS!)
      const response = await fetch('http://localhost:3000/api/enhance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: promptText.trim()
        })
      });
      
      const data = await response.json();
      console.log('✅ Enhancement received:', data);
      
      if (data.enhanced) {
        // For now, just show an alert with the enhanced prompt
        // Later we'll build a nice overlay
        alert(`✨ ENHANCED PROMPT:\n\n${data.enhanced}\n\n(Original: ${data.original})`);
      } else {
        alert('Enhancement failed: ' + (data.error || 'Unknown error'));
      }
      
    } catch (error) {
      console.error('❌ Enhancement failed:', error);
      alert('Enhancement failed. Make sure backend is running on localhost:3000');
    } finally {
      // Reset button
      button.textContent = '✨ Enhance';
      button.disabled = false;
      button.style.cursor = 'pointer';
    }
  };

  // Add button to shadow DOM
  shadow.appendChild(button);

  // Add container to page
  document.body.appendChild(container);
  console.log('✅ Enhance button injected with Shadow DOM!');
}

// Main detection logic with retry
function detectAndInject() {
  const textarea = findTextarea();
  
  if (textarea) {
    injectEnhanceButton(textarea);
  } else {
    setTimeout(detectAndInject, 1000);
  }
}

// Use MutationObserver to detect when ChatGPT loads the textarea dynamically
const observer = new MutationObserver(() => {
  const textarea = findTextarea();
  if (textarea && !document.getElementById('prompt-amplifier-container')) {
    injectEnhanceButton(textarea);
  }
});

// Start observing
observer.observe(document.body, {
  childList: true,
  subtree: true
});

// Try immediately on load
detectAndInject();