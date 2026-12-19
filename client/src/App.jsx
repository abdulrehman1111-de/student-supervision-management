import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import AddStudent from "./pages/AddStudent";
import EditStudent from "./pages/EditStudent";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/add-student" element={<AddStudent />} />
        <Route path="/edit/:id" element={<EditStudent />} />
      </Routes>

      <ToastContainer />
    </BrowserRouter>
  );
};

export default App;
