import { Bell, User2Icon, LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { pages_map } from "../data/data";
import { notifications as initialNotifications } from "../data/data";
import './Navbar.css'


export default function Navbar() {
    const [notificationOpen, setNotificationOpen] = useState(false)

    const [notifications, setNotifications] = useState(initialNotifications)
    const [page, setPage] = useState(pages_map.HOME)

    const unreadNotificationCount = notifications.filter(notification => notification.read == false).length;

    const [unreadNotification, setUnreadNotification] = useState(unreadNotificationCount)


    const readNotification = (notificationId) => {
        console.log(notificationId);
    }

    const readAll = () => {
        setUnreadNotification(0);
    }



    return (
        <header className="navbar" >
            <p style={{
                fontSize: "14px",
                fontWeight: "550",
                color: "var(--text)"
            }}>
                {new Date().toDateString()}
            </p>


            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "15px",
                    cursor: "pointer"
                }}
            >

                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "15px"
                    }}
                >

                    <div className="sidebar-user">
                        <div className="sidebar-avatar"><User2Icon /></div>
                        <div className="sidebar-user-info">
                            <span>Mme Kamga</span>
                            <span>Secretaire</span>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}

