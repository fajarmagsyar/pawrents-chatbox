const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");
const conversation = [];

form.addEventListener("submit", async function (e) {
  e.preventDefault(); // STOP RELOAD!
  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage("user", userMessage);
  conversation.push({ role: "user", text: userMessage });
  input.value = "";
  input.focus();

  const thinkingMessage = appendMessage(
    "bot",
    'Bentar yaa pawrents! <span class="typing-dots"><span></span><span></span><span></span></span>',
  );
  thinkingMessage.classList.add("thinking");

  try {
    const response = await fetch("http://localhost:3000/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversation }),
    });

    if (!response.ok) throw new Error("API error");

    const { result } = await response.json();
    thinkingMessage.remove();
    appendMessage("bot", result, true);
    conversation.push({ role: "model", text: result });
  } catch (error) {
    thinkingMessage.classList.remove("thinking");
    thinkingMessage.querySelector(".message-content").textContent =
      "Oops! Server bermasalah. Coba lagi ya pawrents 😿";
  }
});

input.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey && document.activeElement === input) {
    e.preventDefault(); // STOP RELOAD!
    form.requestSubmit();
  }
});

function appendMessage(sender, text, isMarkdown = false) {
  const msg = document.createElement("div");
  msg.classList.add("message", sender);

  const content = document.createElement("div");
  content.className = "message-content";

  if (isMarkdown) {
    content.innerHTML = marked.parse(text);
  } else {
    content.innerHTML = text;
  }

  msg.appendChild(content);
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

input.focus();
