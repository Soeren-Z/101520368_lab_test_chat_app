import { useEffect, useState, useContext, cache } from "react";
import { io } from "socket.io-client";
import { AuthContext } from "../context/AuthContext";

export default function Chat() {
    const { user, token, logout } = useContext(AuthContext);

    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState([]);
    const [typing, setTyping] = useState("");
    const [rooms, setRooms] = useState([]);
    const [activeChat, setActiveChat] = useState(null);
    const [socket, setSocket] = useState(null);
    const [privateChats, setPrivateChats] = useState([]);

    const joinRoom = async (newRoom) => {
        if (activeChat?.type === "room") {
            socket.emit("leave_room", activeChat.id);
        }
        socket.emit("join_room", newRoom);

        setActiveChat({ type: "room", id: newRoom });

        await loadRoomHistory(newRoom);
    };

    const send = () => {
        if (!activeChat) {
            return;
        }

        if (activeChat.type === "room") {
            socket.emit("send_message", {
                from_user: user,
                room: activeChat.id,
                message
            });
        } else {
            socket.emit("private_message", {
                from_user: user,
                to_user: activeChat.id,
                message
            });
            addPrivateChatUser(activeChat.id);
        }
        setMessage("");
    };

    const openPrivateChat = async (username) => {
        setActiveChat({ type: "private", id: username });

        setMessages([]);
        
        const token = localStorage.getItem("token");

        try {
            const res = await fetch(
                `http://localhost:3000/api/v1/messages/private/${username}`,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );
            const data = await res.json();

            setMessages(data);
        } catch (e) {
            console.error(e);
        }
        
    };

    const loadRoomHistory = async (roomName) => {
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(
                `http://localhost:3000/api/v1/messages/room/${roomName}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            if (!res.ok) {
                throw new Error("Failed to fetch: " + res.status);
            }

            const data = await res.json();
            setMessages(data);
        } catch (e) {
            console.error("Error loading room history:", e);
            setMessages([]);
        }
        
    };

    const addPrivateChatUser = (username) => {
        setPrivateChats(prev => {
            if (!prev.includes(username) && username !== user) {
                return [...prev, username];
            }
            return prev;
        });
    };

    useEffect(() => {
        if (!token || !user) {
            return;
        }
        fetch("http://localhost:3000/api/v1/messages/private/users", {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => res.json())
            .then(data => {
                setPrivateChats(data.filter(u => u !== user));
            })
            .catch(console.error);
    }, [token, user]);

    useEffect(() => {
        if (!token) {
            return;
        }
        fetch("http://localhost:3000/api/v1/rooms", {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then(res => res.json())
            .then(setRooms);
    }, [token]);

    useEffect(() => {
        if (!token) {
            return;
        }

        const s = io("http://localhost:3000", {
            auth: {
                token: localStorage.getItem("token")
            }
        });

        s.on("connect", () => {
            console.log("Connected:", s.id);
        });
        setSocket(s);

        return () => s.disconnect();
    }, [token]);

    useEffect(() => {
        if (!socket) {
            return;
        }
        socket.on("connect", () => {
            console.log("Connected:", socket.id)
        });
        socket.on("receive_message", msg => {
            setMessages(prev => [...prev, msg]);
        });
        socket.on("receive_private_message", (msg) => {
            const otherUser = msg.from_user === user ? msg.to_user : msg.from_user;

            addPrivateChatUser(otherUser);

            if (activeChat?.type === "private" && (activeChat.id === msg.from_user || activeChat.id === msg.to_user)) {
                setMessages(prev => [...prev, msg]);
            }

        });
        socket.on("typing", username => {
            setTyping(username + " is typing...");
            addPrivateChatUser(username);
        });
        return () => {
            socket.off("connect");
            socket.off("receive_message");
            socket.off("receive_private_message");
            socket.off("typing");
        };
    }, [socket]);

    return (
        <div className="flex h-screen">

            {/* LEFT SIDEBAR */}
            <div className="w-64 bg-gray-900 text-white p-4">

                <h2 className="font-bold mb-2">Rooms</h2>

                {rooms.map(r => (
                    <div
                        key={r}
                        onClick={() => joinRoom(r)}
                        className="cursor-pointer p-2 hover:bg-gray-700 rounded"
                    >
                        {r}
                    </div>
                ))}

                <hr className="my-4" />

                <h2 className="font-bold mb-2">Private Chat</h2>

                <input
                    placeholder="Username..."
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            openPrivateChat(e.target.value);
                        }
                    }}
                    className="w-full text-black p-1 rounded"
                />

                <div className="mb-2">
                    {privateChats.map(username => (
                        <div
                            key={username}
                            onClick={() => openPrivateChat(username)}
                            className="cursor-pointer p-2 hover:bg-gray-700 rounded"
                        >
                            {username}
                        </div>
                    ))}
                </div>

            </div>

            {/* RIGHT CHAT AREA */}
            <div className="flex flex-col flex-1">

                {/* HEADER */}
                <div className="flex justify-between p-4 border-b">

                    <h2 className="font-bold">

                        {activeChat
                            ? `${activeChat.type === "room" ? "Room" : "Private"}: ${activeChat.id}`
                            : "Select chat"}

                    </h2>

                    <button
                        onClick={logout}
                        className="bg-red-500 text-white px-3 py-1 rounded"
                    >
                        Logout
                    </button>

                </div>

                {/* MESSAGE AREA */}
                <div className="flex-1 overflow-y-auto p-4">

                    {messages.map((m, i) => (
                        <div key={i}>
                            <b>{m.from_user}</b>: {m.message}
                        </div>
                    ))}

                    <div className="text-gray-400">{typing}</div>

                </div>

                {/* INPUT */}
                <div className="p-4 border-t flex gap-2">

                    <input
                        value={message}
                        onChange={(e) => {

                            setMessage(e.target.value);

                            if (activeChat?.type === "room") {
                                socket.emit("typing", {
                                    room: activeChat.id,
                                    username: user
                                });
                            }
                        }}
                        className="flex-1 border rounded p-2"
                        disabled={!activeChat}
                    />

                    <button
                        onClick={send}
                        className="bg-blue-500 text-white px-4 rounded"
                    >
                        Send
                    </button>

                </div>

            </div>

        </div>
    );
}