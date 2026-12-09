import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'
import { useLoginMutation } from './services/auth'

function App(){
  const {mutate} = useLoginMutation()


  return (
     
  )
}

export default App
