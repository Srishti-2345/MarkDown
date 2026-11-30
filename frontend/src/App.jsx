import React,{ useState,useEffect } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'

function App() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api")
      .then((response) => response.text())
      .then((data) => setMessage(data))
      .catch((error) => console.log(error));
  }, []);

  return (
    <>
      <h1 className="text-3xl font-bold underline">{message}</h1>
    </>
  )
}

export default App
