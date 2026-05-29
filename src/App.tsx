import {  Route, Routes } from "react-router-dom";
import ChatPage from "./features/chat/page";
import AuthPage from "./features/auth/page";

function App() {
  return (
    <Routes>
      <Route path="/" element={<AuthPage/>}/>
    </Routes>
  )
}

export default App;
