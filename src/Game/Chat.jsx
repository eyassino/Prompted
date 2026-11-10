import { useEffect, useRef, useState } from "react";
import { socket } from "../socket";
import { Button, IconButton } from "@mui/material";
import TextField from "@mui/material/TextField";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import CloseIcon from "@mui/icons-material/Close";
import useSound from 'use-sound'
import msgSound from "../assets/chatMsg.mp3";

export default function Chat({ roomCode, playerId, initialChat = [] }) {
    const [chatMessages, setChatMessages] = useState(initialChat);
    const [newMessage, setNewMessage] = useState("");
    const [isMobile] = useState(window.innerWidth <= 1000);
    const [chatVisible, setChatVisible] = useState(window.innerWidth > 1000);
    const chatEndRef = useRef(null);
    const [playMsgSound] = useSound(msgSound, { volume: 0.2 });

    // Set chat messages if there is chat history
    useEffect(() => {
        setChatMessages(initialChat);
    }, [initialChat]);

    // Listen for messages
    useEffect(() => {
        socket.on("newMessage", (message) => {
            setChatMessages((prev) => [...prev, message]);
            playMsgSound();
        });

        return () => {
            socket.off("newMessage");
        };
    }, [playMsgSound]);

    // Auto-scroll to bottom when messages update
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [chatMessages]);

    // Send new message
    const sendMessage = () => {
        if (!newMessage.replace(/\s+/g, ' ').trim() || newMessage.length > 250) {
            return;
        }
        socket.emit("sendMessage", { roomCode, playerId, message: newMessage.replace(/\s+/g, ' ').trim() });
        setNewMessage("");
    };

    if (isMobile && !chatVisible) {
        return (
            <IconButton
                className="chat-toggle-btn"
                onClick={() => setChatVisible(true)}
                aria-label="Show chat"
                color="secondary"
            >
                <ChatBubbleOutlineIcon />
            </IconButton>
        );
    }

    return (
        <div className="chat">
            {isMobile ? (
                <IconButton
                    className="chat-close-btn"
                    onClick={() => setChatVisible(false)}
                    aria-label="Hide chat"
                    color="secondary"
                >
                    <CloseIcon />
                </IconButton>
            ) : null}
            <div className="innerChat">
                {chatMessages.map((msg) => (
                    <div key={msg.id} style={{ marginBottom: "4px", wordWrap: "break-word", overflowWrap: "anywhere", whiteSpace: "pre-wrap" }}>
                        <strong><u>{msg.name}</u>: </strong>
                        <span>{msg.message}</span>
                    </div>
                ))}
                <div ref={chatEndRef} />
            </div>
            <div style={{ margin: "5%", display: "flex" }}>
                <TextField
                    sx={{
                        // Input text
                        "& .MuiInputBase-input": { color: "white" },
                        // Label
                        "& .MuiInputLabel-root": { color: "white" },
                        '& .MuiOutlinedInput-root': {
                            '& fieldset': {
                                borderColor: 'purple',
                            },
                            '&:hover fieldset': {
                                borderColor: "rgb(209, 44, 205)",
                            },
                        },
                        backgroundColor: "rgba(44, 14, 56, 0.7)"
                    }}
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    label="Message"
                    color="secondary"
                    variant="outlined"
                    slotProps={{ htmlInput: { maxLength: 250 } }}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            sendMessage();
                        }
                    }}
                />
                <Button
                    sx={{
                        marginLeft: 1 + "em",
                        backgroundColor: "rgba(44, 14, 56, 0.7)",
                        "&:hover": {
                            backgroundColor: "#5a1d73",
                        },
                        border: "1px solid purple",
                    }}
                    variant="contained"
                    color="secondary"
                    onClick={sendMessage}
                >Send</Button>
            </div>
        </div>
    );
}
