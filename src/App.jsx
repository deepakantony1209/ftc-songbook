import { Routes, Route } from 'react-router-dom';
import PrimaryNav from './components/PrimaryNav';
import Home from './pages/Home';
import CategoryView from './pages/CategoryView';
import SongView from './pages/SongView';
import Login from './pages/Login';
import AddSong from './pages/AddSong';
import ManageSongs from './pages/ManageSongs';
import SearchView from './pages/SearchView'; // Import the new component
import './App.css';

function App() {
  return (
    <div className="min-vh-100">
      <PrimaryNav />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/category/:categoryName" element={<CategoryView />} />
          <Route path="/song/:songId" element={<SongView />} />
          <Route path="/login" element={<Login />} />
          <Route path="/add-song" element={<AddSong />} />
          <Route path="/manage-songs" element={<ManageSongs />} />
          <Route path="/search" element={<SearchView />} /> {/* Add the new route */}
        </Routes>
      </main>
    </div>
  )
}

export default App;