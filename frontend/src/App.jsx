import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import CreateGreeting from './components/CreateGreeting';
import ViewGreeting from './components/ViewGreeting';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CreateGreeting />} />
        <Route path="/view/:code" element={<ViewGreeting />} />
      </Routes>
    </BrowserRouter>
  );
}
export default App;