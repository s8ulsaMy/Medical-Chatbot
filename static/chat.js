/* ============================================
   PART 3: THE "ALIVE" FACTOR - INTERACTIVE LOGIC
   ============================================ */

// Wait for DOM to be fully loaded before executing
$(document).ready(function() {
    
    // ============================================
    // DYNAMIC TAB TITLE - Cycling Titles
    // ============================================
    
    const tabTitles = [
        'MediMind',
        'How can I help you?',
        'Your Health Assistant',
        'Ask me anything!',
        'MediMind'
    ];
    
    let currentTitleIndex = 0;
    
    /**
     * Cycle through engaging tab titles
     */
    function cycleTabTitle() {
        document.title = tabTitles[currentTitleIndex];
        currentTitleIndex = (currentTitleIndex + 1) % tabTitles.length;
    }
    
    // Start cycling titles every 3 seconds
    setInterval(cycleTabTitle, 3000);
    
    // ============================================
    // WELCOME MESSAGE - Animated Entry
    // ============================================
    
    /**
     * Display animated welcome message on page load
     */
    function showWelcomeMessage() {
        const welcomeText = "Hello! I'm MediMind, your intelligent medical assistant. I can help answer questions about medical topics, analyze symptoms, and provide health information. How can I assist you today?";
        const time = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
        
        // Create welcome message element (NO AVATAR - cleaner UI)
        const welcomeHtml = `
            <div class="msg_container bot welcome-message">
                <div class="msg_bubble bot">
                    ${escapeHtml(welcomeText)}
                    <span class="msg_time">${time}</span>
                </div>
            </div>
        `;
        
        // Add to chat with initial hidden state
        const $welcomeMsg = $(welcomeHtml).css({
            opacity: 0,
            transform: 'translateY(20px)'
        });
        
        $('#messageFormeight').append($welcomeMsg);
        
        // Animate in after a short delay
        setTimeout(function() {
            $welcomeMsg.css({
                opacity: 1,
                transform: 'translateY(0)',
                transition: 'opacity 0.5s ease, transform 0.5s ease'
            });
            scrollToBottom();
        }, 500);
    }
    
    // Show welcome message on page load
    showWelcomeMessage();
    
    // ============================================
    // INPUT AUTO-RESIZE - Dynamic Height
    // ============================================
    
    /**
     * Auto-resize textarea based on content
     */
    function autoResizeTextarea() {
        const textarea = $('#text')[0];
        if (textarea) {
            // Reset height to auto to get correct scrollHeight
            textarea.style.height = 'auto';
            
            // Set new height based on content (max 6 lines)
            const maxHeight = 150; // ~6 lines
            const newHeight = Math.min(textarea.scrollHeight, maxHeight);
            textarea.style.height = newHeight + 'px';
            textarea.style.overflowY = textarea.scrollHeight > maxHeight ? 'auto' : 'hidden';
        }
    }
    
    // Auto-resize on input
    $('#text').on('input', autoResizeTextarea);
    
    // Auto-resize on paste
    $('#text').on('paste', function() {
        setTimeout(autoResizeTextarea, 10);
    });
    
    // ============================================
    // 1. TYPING INDICATOR - Show/Hide Functions
    // ============================================
    
    /**
     * Show the typing indicator
     * Called immediately when user sends a message
     */
    function showTypingIndicator() {
        $('#typing-indicator').fadeIn(200);
        scrollToBottom(); // Scroll to show typing indicator
    }
    
    /**
     * Hide the typing indicator
     * Called when bot response is received
     */
    function hideTypingIndicator() {
        $('#typing-indicator').fadeOut(200);
    }
    
    // ============================================
    // 2. AUTOMATIC SCROLLING - Smart Scroll Function
    // ============================================
    
    /**
     * Automatically scrolls the chat container to the very bottom
     * Called every time a new message is added (user or bot)
     */
    function scrollToBottom() {
        const chatContainer = $('#messageFormeight')[0];
        if (chatContainer) {
            // Use setTimeout to ensure DOM is updated before scrolling
            setTimeout(function() {
                chatContainer.scrollTop = chatContainer.scrollHeight;
            }, 100);
        }
    }
    
    // ============================================
    // 3. SMART FORM HANDLING - Prevent Default & Clear Input
    // ============================================
    
    /**
     * Handle form submission
     * Prevents page reload and processes the message
     */
    $('#messageArea').on('submit', function(event) {
        // CRITICAL: Prevent default form submission (page reload)
        event.preventDefault();
        
        // Get the message text from input field
        const rawText = $('#text').val().trim();
        
        // Don't send empty messages
        if (!rawText) {
            return;
        }
        
        // Clear the input field immediately so user can type again
        $('#text').val('');
        
        // Get current time for message timestamp
        const date = new Date();
        const hour = date.getHours();
        const minute = date.getMinutes().toString().padStart(2, '0');
        const str_time = hour + ':' + minute;
        
        // Display user message immediately
        displayUserMessage(rawText, str_time);
        
        // Show typing indicator (bot is "thinking")
        showTypingIndicator();
        
        // Send message to server via AJAX
        sendMessageToServer(rawText, str_time);
    });
    
    // ============================================
    // 4. ENTER KEY SUPPORT - Submit on Enter Press
    // ============================================
    
    /**
     * Listen for Enter key press in the input field
     * Submits the form when Enter is pressed (but not Shift+Enter)
     */
    $('#text').on('keydown', function(event) {
        // If Enter key is pressed (without Shift)
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault(); // Prevent new line
            $('#messageArea').submit(); // Trigger form submission
            // Reset textarea height after submit
            setTimeout(autoResizeTextarea, 10);
        }
    });
    
    // ============================================
    // MESSAGE DISPLAY FUNCTIONS
    // ============================================
    
    /**
     * Display user message in the chat with animation
     * @param {string} message - The message text
     * @param {string} time - The timestamp
     */
    function displayUserMessage(message, time) {
        const userHtml = `
            <div class="d-flex justify-content-end mb-4 msg-container-animate">
                <div class="msg_cotainer_send">
                    ${escapeHtml(message)}
                    <span class="msg_time_send">${time}</span>
                </div>
                <div class="img_cont_msg">
                    <img src="https://i.ibb.co/d5b84Xw/Untitled-design.png" class="rounded-circle user_img_msg" alt="User">
                </div>
            </div>
        `;
        
        const $message = $(userHtml).css({
            opacity: 0,
            transform: 'translateY(20px)'
        });
        
        $('#messageFormeight').append($message);
        
        // Trigger animation
        setTimeout(function() {
            $message.css({
                opacity: 1,
                transform: 'translateY(0)',
                transition: 'opacity 0.4s ease, transform 0.4s ease'
            });
        }, 10);
        
        scrollToBottom(); // Auto-scroll to show new message
    }
    
    /**
     * Display bot message in the chat with animation
     * @param {string} message - The message text
     * @param {string} time - The timestamp
     * @param {boolean} isError - Whether this is an error message
     */
    function displayBotMessage(message, time, isError = false) {
        const errorStyle = isError ? 'style="background-color: #ff6b6b; color: white;"' : '';
        const errorIcon = isError ? '⚠️ ' : '';
        
        // Bot message (NO AVATAR - cleaner UI, header logo is enough)
        const botHtml = `
            <div class="d-flex justify-content-start mb-4 msg-container-animate">
                <div class="msg_cotainer" ${errorStyle}>
                    ${errorIcon}${escapeHtml(message)}
                    <span class="msg_time">${time}</span>
                </div>
            </div>
        `;
        
        const $message = $(botHtml).css({
            opacity: 0,
            transform: 'translateY(20px)'
        });
        
        // CRITICAL FIX: Append to bottom (end) of chat container
        $('#messageFormeight').append($message);
        
        // Trigger animation
        setTimeout(function() {
            $message.css({
                opacity: 1,
                transform: 'translateY(0)',
                transition: 'opacity 0.4s ease, transform 0.4s ease'
            });
        }, 10);
        
        scrollToBottom(); // Auto-scroll to show new message
    }
    
    // ============================================
    // AJAX COMMUNICATION WITH SERVER
    // ============================================
    
    /**
     * Send message to server and handle response
     * @param {string} message - The message to send
     * @param {string} time - The timestamp
     */
    function sendMessageToServer(message, time) {
        $.ajax({
            data: {
                msg: message
            },
            type: 'POST',
            url: '/get',
            dataType: 'text',
            timeout: 30000, // 30 second timeout
            
            // Success: Bot responded
            success: function(data, textStatus, jqXHR) {
                // Hide typing indicator
                hideTypingIndicator();
                
                // Try to parse response as JSON (for errors)
                let responseData;
                try {
                    responseData = JSON.parse(data);
                    if (responseData.error) {
                        // It's an error response
                        displayBotMessage(responseData.error, time, true);
                        return;
                    }
                } catch (e) {
                    // Not JSON, treat as plain text (successful response)
                    responseData = { answer: data };
                }
                
                // Display bot's response
                const botResponse = responseData.answer || data;
                displayBotMessage(botResponse, time, false);
            },
            
            // Error: Request failed
            error: function(jqXHR, textStatus, errorThrown) {
                // Hide typing indicator
                hideTypingIndicator();
                
                // Determine error message
                let errorMsg = 'An error occurred. Please try again.';
                
                if (jqXHR.responseJSON && jqXHR.responseJSON.error) {
                    errorMsg = jqXHR.responseJSON.error;
                } else if (jqXHR.responseText) {
                    try {
                        const errorResponse = JSON.parse(jqXHR.responseText);
                        if (errorResponse.error) {
                            errorMsg = errorResponse.error;
                        }
                    } catch (e) {
                        // Not JSON, use status-based message
                        if (jqXHR.status === 429) {
                            errorMsg = 'API quota exceeded. Please check your account billing.';
                        } else if (jqXHR.status === 401) {
                            errorMsg = 'Invalid API key. Please check your configuration.';
                        } else if (jqXHR.status === 500) {
                            errorMsg = 'Server error. Please try again later.';
                        } else if (jqXHR.status === 0 || textStatus === 'timeout') {
                            errorMsg = 'Request timed out. Please check your connection.';
                        }
                    }
                } else {
                    // Network or other error
                    if (jqXHR.status === 429) {
                        errorMsg = 'API quota exceeded. Please check your account billing.';
                    } else if (jqXHR.status === 401) {
                        errorMsg = 'Invalid API key. Please check your configuration.';
                    }
                }
                
                // Display error message
                displayBotMessage(errorMsg, time, true);
            }
        });
    }
    
    // ============================================
    // UTILITY FUNCTIONS
    // ============================================
    
    /**
     * Escape HTML to prevent XSS attacks
     * @param {string} text - Text to escape
     * @returns {string} - Escaped HTML
     */
    function escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, function(m) { return map[m]; });
    }
    
    // ============================================
    // INITIALIZATION
    // ============================================
    
    // Focus on input field when page loads (better UX)
    $('#text').focus();
    
    // Initial scroll to bottom (in case there are existing messages)
    scrollToBottom();
    
    // Log that script is loaded (for debugging)
    console.log('✅ Medical Chatbot UI initialized successfully!');
    
});
