import React, { useContext } from 'react'
import { AppContext } from '../context/AppContext'

const Header = () => {
  // Access userData from our global state
  const { userData } = useContext(AppContext);

  return (
    <div className='flex flex-col items-center mt-36 px-4 text-center'>
      {/* Reliable Hand Wave Image */}
      <img 
        src="https://res.cloudinary.com/da0p88n5r/image/upload/v1710515137/hand_wave_pmo8fu.png" 
        alt="Hand Wave" 
        className='w-32 aspect-square mb-6'
      />

      <h1 className='flex items-center gap-2 text-xl sm:text-3xl font-medium mb-2 text-gray-800'>
        {/* If userData exists, show name, otherwise show "Developer" */}
        Hey {userData ? userData.name : 'Developer'}! 
        <img src="/hand_wave.png" alt="" className='w-8 aspect-square' />
      </h1>

      <h2 className='text-3xl sm:text-6xl font-semibold mb-4 text-slate-900'>
        Welcome to our app
      </h2>

      <p className='mb-10 max-w-md text-gray-600 leading-relaxed'>
        Let's start with a quick product tour and we will have you up and running in no time!
      </p>

      <button className='border border-gray-800 rounded-full px-10 py-3 text-lg hover:bg-slate-900 hover:text-white transition-all duration-300 cursor-pointer font-medium shadow-sm'>
        Get Started
      </button>
    </div>
  )
}

export default Header