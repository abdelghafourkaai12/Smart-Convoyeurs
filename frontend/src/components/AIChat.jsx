import { useState } from "react";
import {
  Bot,
  Send,
  X,
  Trash2,
  User,
} from "lucide-react";

function AIChat() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Bonjour 👋 Je suis Convoyeur AI. Je peux vous aider à analyser les convoyeurs, les arrêts, la maintenance et les données du projet.",
    },
  ]);

  const sendMessage = async () => {
    if (!message.trim() || loading) return;

    const userMessage = {
      role: "user",
      content: message,
    };

    setMessages((prev) => [...prev, userMessage]);

    const currentMessage = message;

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:3000/api/ai/chat",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: currentMessage,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Erreur serveur");
      }

      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            data.message ||
            "Je n'ai pas pu générer une réponse.",
        },
      ]);
    } catch (error) {
      console.error(error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "⚠️ Le serveur AI n'est pas encore connecté. Nous allons le connecter avec le backend.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: "assistant",
        content:
          "Conversation supprimée. Comment puis-je vous aider ?",
      },
    ]);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      {!open && (
        <button
          className="ai-floating-button"
          onClick={() => setOpen(true)}
          title="Convoyeur AI"
        >
          <Bot size={28} />
        </button>
      )}

      {open && (
        <div className="ai-chat">

          <div className="ai-chat-header">

            <div className="ai-title">

              <div className="ai-icon">
                <Bot size={22} />
              </div>

              <div>
                <strong>Convoyeur AI</strong>

                <span>
                  Assistant intelligent
                </span>
              </div>

            </div>

            <div className="ai-header-actions">

              <button
                onClick={clearChat}
                title="Effacer"
              >
                <Trash2 size={17} />
              </button>

              <button
                onClick={() => setOpen(false)}
                title="Fermer"
              >
                <X size={19} />
              </button>

            </div>

          </div>

          <div className="ai-messages">

            {messages.map((msg, index) => (

              <div
                key={index}
                className={`ai-message ${
                  msg.role === "user"
                    ? "user-message"
                    : "assistant-message"
                }`}
              >

                <div className="message-icon">

                  {msg.role === "user" ? (
                    <User size={16} />
                  ) : (
                    <Bot size={16} />
                  )}

                </div>

                <div className="message-content">
                  {msg.content}
                </div>

              </div>

            ))}

            {loading && (
              <div className="ai-message assistant-message">

                <div className="message-icon">
                  <Bot size={16} />
                </div>

                <div className="message-content">
                  Analyse en cours...
                </div>

              </div>
            )}

          </div>

          <div className="ai-input-area">

            <textarea
              value={message}
              onChange={(e) =>
                setMessage(e.target.value)
              }
              onKeyDown={handleKeyDown}
              placeholder="Posez votre question..."
              rows={1}
              disabled={loading}
            />

            <button
              onClick={sendMessage}
              disabled={
                loading || !message.trim()
              }
            >
              <Send size={18} />
            </button>

          </div>

        </div>
      )}
    </>
  );
}

export default AIChat;