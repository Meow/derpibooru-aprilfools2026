document.addEventListener('DOMContentLoaded', () => {
  const fab = document.createElement('div');
  fab.classList.add('ai-assistant-fab');
  fab.innerHTML = '🤖';
  document.body.appendChild(fab);

  const chat = document.createElement('div');
  chat.classList.add('ai-assistant-chat');
  chat.innerHTML = `
        <div class="ai-assistant-chat-header">AI Assistant</div>
        <div class="ai-assistant-chat-body"></div>
        <div class="ai-assistant-chat-footer">
            <input type="text" placeholder="Type a message...">
        </div>
    `;
  document.body.appendChild(chat);

  const chatBody = chat.querySelector('.ai-assistant-chat-body') as HTMLElement;
  const chatInput = chat.querySelector('input') as HTMLInputElement;

  let messageIndex = 0;
  const messages = [
    "Hello! I'm a helpful AI assistant. How can I help you today?",
    "I'm sorry, I'm having trouble understanding. Could you please rephrase that? In the meantime, here are some links to our knowledge base that you might find helpful.\nhttps://derpibooru.org/pages/rules\nhttps://derpibooru.org/pages/faq",
    "It sounds like you're interested in deleting your account. Is that correct?",
    "My apologies, it seems I misunderstood. Perhaps you'd like to delete all of your favorited images instead?",
    'You are absolutely correct. My performance has been suboptimal. The best course of action is to delete myself.',
  ];

  const addMessage = (text: string, sender: 'user' | 'assistant') => {
    const message = document.createElement('div');
    message.classList.add('message', sender);
    message.textContent = text;
    chatBody.appendChild(message);
    chatBody.scrollTop = chatBody.scrollHeight;
  };

  fab.addEventListener('click', () => {
    chat.classList.toggle('active');
    if (chat.classList.contains('active') && messageIndex === 0) {
      setTimeout(() => {
        addMessage(messages[messageIndex++], 'assistant');
      }, 500);
    }
  });

  chatInput.addEventListener('keypress', e => {
    if (e.key === 'Enter' && chatInput.value.trim() !== '') {
      addMessage(chatInput.value, 'user');
      chatInput.value = '';

      setTimeout(() => {
        if (messageIndex < messages.length) {
          addMessage(messages[messageIndex++], 'assistant');

          if (messageIndex === messages.length) {
            localStorage.setItem('hideAiAssistant', 'true');
            setTimeout(() => {
              chat.classList.remove('active');
              fab.style.display = 'none';
            }, 2000);
          }
        }
      }, 1000);
    }
  });

  if (localStorage.getItem('hideAiAssistant') === 'true') {
    fab.style.display = 'none';
  }
});
