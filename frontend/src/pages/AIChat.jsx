import { useEffect, useRef, useState } from "react"


function AIChat() {
  const [messages, setMessages] = useState([])

  const [input, setInput] = useState("")

  const [isTyping, setIsTyping] = useState(false)

  const messagesEndRef = useRef(null)


  const suggestedPrompts = [
    {
      icon: "✦",
      title: "Analyse my sales",
      text: "Analyse my sales performance.",
    },
    {
      icon: "♙",
      title: "Find a customer",
      text: "Help me find a customer.",
    },
    {
      icon: "◈",
      title: "Check my products",
      text: "Show me my product information.",
    },
    {
      icon: "⚡",
      title: "Help me make a sale",
      text: "Help me with a customer who is ready to buy.",
    },
  ]


  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    })
  }, [messages, isTyping])


  // =====================================================
  // CONNECT TO AICA BACKEND
  // =====================================================

  const createAIResponse = async (message) => {

    const storedUser =
      localStorage.getItem("aica_user")


    let userId = null
    let businessId = null


    if (storedUser) {

      try {

        const user =
          JSON.parse(storedUser)


        userId =
          user.id ||
          null


        businessId =
          user.business_id ||
          null

      } catch (error) {

        console.error(
          "Unable to read AICA user:",
          error
        )

      }

    }


    if (!userId) {

      throw new Error(
        "No authenticated AICA user was found. Please log in again."
      )

    }


    if (!businessId) {

      throw new Error(
        "No AICA business was found for this user. Please complete your business setup."
      )

    }


    const response = await fetch(
      "http://127.0.0.1:5050/chat",
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          message,

          user_id: userId,

          business_id: businessId,
        }),
      }
    )


    const data =
      await response.json()


    if (!response.ok) {

      console.error(
        "AICA API error:",
        response.status,
        data
      )


      throw new Error(
        data.error ||
        data.message ||
        `AICA API error: ${response.status}`
      )

    }


    return {
      id: crypto.randomUUID(),

      sender: "ai",

      text:
        data.message ||
        data.response ||
        "AICA returned an empty response.",

      time: "Just now",
    }
  }


  // =====================================================
  // SEND MESSAGE
  // =====================================================

  const sendMessage = async (messageText) => {

    const message =
      messageText.trim()


    if (!message || isTyping) return


    const userMessage = {
      id: crypto.randomUUID(),

      sender: "user",

      text: message,

      time: "Just now",
    }


    setMessages((current) => [
      ...current,
      userMessage,
    ])


    setInput("")

    setIsTyping(true)


    try {

      const aiMessage =
        await createAIResponse(
          message
        )


      setMessages((current) => [
        ...current,
        aiMessage,
      ])

    } catch (error) {

      console.error(
        "AICA AI error:",
        error
      )


      const errorMessage = {
        id: crypto.randomUUID(),

        sender: "ai",

        text:
          error.message ||
          "I'm sorry, but I couldn't connect to the AICA AI engine. Please try again.",

        time: "Just now",
      }


      setMessages((current) => [
        ...current,
        errorMessage,
      ])

    } finally {

      setIsTyping(false)

    }
  }


  // =====================================================
  // SEND BUTTON
  // =====================================================

  const handleSend = () => {
    sendMessage(input)
  }


  // =====================================================
  // ENTER KEY
  // =====================================================

  const handleKeyDown = (event) => {

    if (
      event.key === "Enter" &&
      !event.shiftKey
    ) {

      event.preventDefault()

      handleSend()

    }
  }


  // =====================================================
  // SUGGESTED PROMPTS
  // =====================================================

  const handleSuggestedPrompt = (prompt) => {
    sendMessage(prompt)
  }


  // =====================================================
  // COPY RESPONSE
  // =====================================================

  const handleCopy = async (text) => {

    try {

      await navigator.clipboard.writeText(text)

    } catch {

      console.log("Copy failed.")

    }
  }


  // =====================================================
  // REGENERATE RESPONSE
  // =====================================================

  const handleRegenerate = async (messageId) => {

    if (isTyping) return


    const messageIndex =
      messages.findIndex(
        (message) =>
          message.id === messageId
      )


    if (messageIndex === -1) return


    let originalUserMessage = null


    for (
      let index = messageIndex - 1;
      index >= 0;
      index--
    ) {

      if (
        messages[index].sender === "user"
      ) {

        originalUserMessage =
          messages[index].text

        break

      }

    }


    if (!originalUserMessage) return


    setMessages((current) =>
      current.filter(
        (message) =>
          message.id !== messageId
      )
    )


    setIsTyping(true)


    try {

      const regeneratedMessage =
        await createAIResponse(
          originalUserMessage
        )


      setMessages((current) => [
        ...current,
        regeneratedMessage,
      ])

    } catch (error) {

      console.error(
        "AICA regenerate error:",
        error
      )


      const errorMessage = {
        id: crypto.randomUUID(),

        sender: "ai",

        text:
          error.message ||
          "I'm sorry, I couldn't regenerate that response. Please try again.",

        time: "Just now",
      }


      setMessages((current) => [
        ...current,
        errorMessage,
      ])

    } finally {

      setIsTyping(false)

    }
  }


  // =====================================================
  // CLEAR CHAT
  // =====================================================

  const handleClearChat = () => {

    if (isTyping) return

    setMessages([])

  }


  const showWelcome =
    messages.length === 0


  return (
    <div className="ai-chat-page">


      {/* =====================================================
          HEADER
          ===================================================== */}

      <div className="ai-chat-header">

        <div className="ai-chat-title-area">

          <div className="ai-chat-eyebrow">
            AICA INTELLIGENCE
          </div>

          <h1>
            AI Chat
          </h1>

          <p>
            Have a conversation with your AICA AI assistant.
          </p>

        </div>


        <div className="ai-chat-header-actions">

          {!showWelcome && (

            <button
              type="button"
              className="ai-clear-button"
              onClick={handleClearChat}
              disabled={isTyping}
            >
              <span>⌫</span>
              Clear chat
            </button>

          )}


          <div className="ai-online-status">

            <span className="ai-status-dot"></span>

            Online

          </div>

        </div>

      </div>


      <div className="ai-chat-container">


        <div className="ai-chat-messages">


          {showWelcome && (

            <div className="ai-chat-welcome">

              <div className="ai-welcome-icon">
                A
              </div>


              <div className="ai-welcome-eyebrow">
                YOUR AICA ASSISTANT
              </div>


              <h2>
                How can I help you today?
              </h2>


              <p>
                Ask AICA questions, analyse your business,
                find customers, explore products or get help
                closing your next sale.
              </p>


              <div className="ai-suggested-prompts">


                {suggestedPrompts.map((prompt) => (

                  <button
                    key={prompt.title}
                    type="button"
                    className="ai-suggested-prompt"
                    onClick={() =>
                      handleSuggestedPrompt(prompt.text)
                    }
                  >

                    <span className="ai-suggested-icon">
                      {prompt.icon}
                    </span>


                    <span className="ai-suggested-content">

                      <strong>
                        {prompt.title}
                      </strong>

                      <small>
                        {prompt.text}
                      </small>

                    </span>


                    <span className="ai-suggested-arrow">
                      →
                    </span>

                  </button>

                ))}


              </div>

            </div>

          )}


          {messages.map((message) => (

            <div
              key={message.id}
              className={`ai-message-row ${
                message.sender === "user"
                  ? "ai-message-user"
                  : "ai-message-assistant"
              }`}
            >


              {message.sender === "ai" && (

                <div className="ai-avatar">
                  A
                </div>

              )}


              <div className="ai-message-content">


                <div className="ai-message-name">
                  {message.sender === "user"
                    ? "You"
                    : "AICA"}
                </div>


                <div className="ai-message-bubble">
                  {message.text}
                </div>


                {message.sender === "ai" && (

                  <div className="ai-message-actions">

                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(message.text)
                      }
                    >
                      ⧉ Copy
                    </button>


                    <button
                      type="button"
                      onClick={() =>
                        handleRegenerate(message.id)
                      }
                      disabled={isTyping}
                    >
                      ↻ Regenerate
                    </button>

                  </div>

                )}


                <div className="ai-message-time">
                  {message.time}
                </div>


              </div>


            </div>

          ))}


          {isTyping && (

            <div className="ai-message-row ai-message-assistant">


              <div className="ai-avatar">
                A
              </div>


              <div className="ai-message-content">

                <div className="ai-message-name">
                  AICA
                </div>


                <div className="ai-message-bubble ai-typing">

                  <span></span>
                  <span></span>
                  <span></span>

                </div>

              </div>


            </div>

          )}


          <div ref={messagesEndRef} />

        </div>


        <div className="ai-chat-input-section">


          <div className="ai-chat-input-wrapper">


            <textarea
              value={input}
              onChange={(event) =>
                setInput(event.target.value)
              }
              onKeyDown={handleKeyDown}
              placeholder="Ask AICA anything..."
              rows="1"
            />


            <button
              type="button"
              className="ai-send-button"
              onClick={handleSend}
              disabled={
                !input.trim() ||
                isTyping
              }
            >

              <span>
                Send
              </span>

              <span className="ai-send-arrow">
                →
              </span>

            </button>


          </div>


          <div className="ai-input-hint">
            Press Enter to send · Shift + Enter for a new line
          </div>


        </div>


      </div>


    </div>
  )
}


export default AIChat
