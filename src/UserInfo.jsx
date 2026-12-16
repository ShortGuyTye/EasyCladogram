<!DOCTYPE html>
<html lang="en">
    <head>
        <title>Settings</title>
        <link rel="stylesheet" href="/main.css">
        <meta charset="utf-8">
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Merriweather:ital,opsz,wght@0,18..144,300..900;1,18..144,300..900&family=Tomorrow:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap" rel="stylesheet">

    </head>

    <body>
        <div class=nav>
            <h1 id="title">EasyCladogram</h1>
            <p id="settings">&#x2699</p>
        </div>

        <form action="/" method="post">
            <label for="username">Username: </label>
            <input type="text" name="username" id="username" required></input>
            <label for="password">Password: </label>
            <input type="password" name="password" id="password" required></input>
            <label for="color">Color in Hexadecimal: </label>
            <input type="text" name="color" id="color"></input>
            <hr>
            <button type="submit">Save</button>
        </form>
    </body>
    <script>
        document.getElementById("settings")
                .addEventListener("click", () => window.location.href = "/userInfo.html");
        document.getElementById("title")
                .addEventListener("click", () => window.location.href = "/index.html");
    </script>
</html>