import React, { useState, useEffect, useRef } from "react";
import api from "../api.js";

function Chatbot() {

    const [open, setOpen] = useState(false);
    const [question, setQuestion] = useState("");
    const [loading, setLoading] = useState(false);

    const [messages, setMessages] = useState([
        {
            role: "bot",
            text: "Hello! 👋 I am your EventHub AI Assistant. How can I help you today?"
        }
    ]);

    const messagesEnd = useRef(null);

    // Automatically scroll to the latest message

    useEffect(() => {
        messagesEnd.current?.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });
    }, [messages, loading, open]);


    // Send message to FastAPI

    async function sendMessage(e) {

        e.preventDefault();

        const text = question.trim();

        if (!text || loading) return;

        setMessages((prev) => [
            ...prev,
            {
                role: "user",
                text: text
            }
        ]);

        setQuestion("");
        setLoading(true);

        try {

            const res = await api.post("/chatbot", {
                message: text
            });

            console.log("Chatbot Response:", res.data);

            setMessages((prev) => [
                ...prev,
                {
                    role: "bot",
                    text: res.data.reply || "No response received."
                }
            ]);

        } catch (err) {

            console.error("Chatbot Error:", err);
            console.error("Response:", err.response?.data);

            const detail = err.response?.data?.detail;

            setMessages((prev) => [
                ...prev,
                {
                    role: "bot",
                    text: detail
                        ? typeof detail === "string"
                            ? detail
                            : JSON.stringify(detail)
                        : err.message || "Something went wrong."
                }
            ]);

        } finally {

            setLoading(false);

        }
    }


    return (
        <>

            {/* FLOATING CHATBOT BUTTON */}

            <button
                type="button"
                className="chat-toggle"
                onClick={() => {
                    console.log("Chatbot button clicked");
                    setOpen((prev) => !prev);
                }}
                aria-label={open ? "Close chatbot" : "Open chatbot"}
            >
                {open ? "✕" : "🤖"}
            </button>


            {/* CHATBOT WINDOW */}

            {open && (

                <div className="chat-window">

                    {/* HEADER */}

                    <div className="chat-header">

                        <div>
                            <h5>🤖 EventHub AI Assistant</h5>
                            <small>Powered by Gemini AI</small>
                        </div>

                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            aria-label="Close chatbot"
                        >
                            ✕
                        </button>

                    </div>


                    {/* CHAT MESSAGES */}

                    <div className="chat-messages">

                        {messages.map((message, index) => (

                            <div
                                key={index}
                                className={`chat-message ${message.role}`}
                            >
                                {message.text}
                            </div>

                        ))}


                        {/* LOADING MESSAGE */}

                        {loading && (

                            <div className="chat-message bot">
                                🤖 Thinking...
                            </div>

                        )}

                        <div ref={messagesEnd}></div>

                    </div>


                    {/* MESSAGE INPUT */}

                    <form
                        className="chat-input"
                        onSubmit={sendMessage}
                    >

                        <input
                            type="text"
                            placeholder="Ask about events..."
                            value={question}
                            maxLength={2000}
                            autoComplete="off"
                            onChange={(e) =>
                                setQuestion(e.target.value)
                            }
                        />

                        <button
                            type="submit"
                            disabled={loading || !question.trim()}
                        >
                            {loading ? "Wait..." : "Send"}
                        </button>

                    </form>

                </div>

            )}

        </>
    );
}

export default Chatbot;