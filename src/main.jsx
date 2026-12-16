import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import './main.css'
import App from './App.jsx'
import Taxonomy from './Taxonomy.jsx'
import Cladogram from './Cladogram.jsx'

const router = createBrowserRouter([
  { path: "/", element: <App /> },
  { path: "/taxonomy", element: <Taxonomy /> },
  { path: "/taxonomy/cladogram", element: <Cladogram /> }
]);

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<RouterProvider router={router} />);