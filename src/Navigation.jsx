import { useNavigate } from "react-router-dom";

function Nav() {
    const navigate = useNavigate();
    function goHome() {
        navigate("/")
    }

    return (
        <>
            <div className="nav">
                <h1 id="title" onClick={goHome}>EasyCladogram</h1>
                <p id="settings">&#x2699;</p>
            </div>
        </>
    )
}

export default Nav;