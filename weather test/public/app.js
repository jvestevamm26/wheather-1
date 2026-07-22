const form = document.querySelector("#weather-form");
const input = document.querySelector("#question");
const chat = document.querySelector("#chat");
const send = form.querySelector("button");

document.querySelectorAll(".suggestions button").forEach(button => {
  button.addEventListener("click", () => { input.value = button.textContent; form.requestSubmit(); });
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  const question = input.value.trim();
  if (!question) return;
  addMessage(question, "user");
  input.value = "";
  send.disabled = true;
  const typing = addMessage("Checking the latest forecast…", "assistant typing");

  try {
    const response = await fetch("/api/chat", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question })
    });
    const data = await response.json();
    typing.remove();
    addMessage(response.ok ? data.answer : data.error, "assistant");
  } catch {
    typing.remove();
    addMessage("I couldn't reach the weather service. Please try again.", "assistant");
  } finally {
    send.disabled = false;
    input.focus();
  }
});

function addMessage(text, type) {
  const item = document.createElement("div");
  item.className = `message ${type}`;
  if (type.includes("assistant")) {
    const avatar = document.createElement("span");
    avatar.className = "avatar";
    avatar.textContent = "☁";
    item.appendChild(avatar);
  }
  const bubble = document.createElement("p");
  bubble.textContent = text;
  item.appendChild(bubble);
  chat.appendChild(item);
  chat.scrollTop = chat.scrollHeight;
  return item;
}
