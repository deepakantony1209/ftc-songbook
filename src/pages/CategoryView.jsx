import { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import LoadingSpinner from '../components/LoadingSpinner';
import { Container, Form, Dropdown, Table } from 'react-bootstrap';
import { motion } from 'framer-motion';
import { categories } from '../data';
import { ArrowUpDown } from 'lucide-react';

export default function CategoryView() {
  const { categoryName } = useParams();
  const navigate = useNavigate();
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'title', direction: 'ascending' });

  useEffect(() => {
    setSearchQuery(''); 
    
    const fetchSongs = async () => {
      setLoading(true);
      const { data } = await supabase
        .from('songs')
        .select('*')
        .eq('category', categoryName)
      setSongs(data || []);
      setLoading(false);
    };
    fetchSongs();
  }, [categoryName]);

  const filteredSongs = useMemo(() => {
    if (!searchQuery) return songs;
    return songs.filter(song =>
      song.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [songs, searchQuery]);

  const sortedSongs = useMemo(() => {
    let sortableItems = [...filteredSongs];
    if (sortConfig.key !== null) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key] == null) return 1;
        if (b[sortConfig.key] == null) return -1;
        
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [filteredSongs, sortConfig]);

  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const getSortIndicator = (key) => {
    if (sortConfig.key !== key) {
        return <ArrowUpDown size={16} className="ms-2 sort-indicator" />;
    }
    return sortConfig.direction === 'ascending' ? ' ▲' : ' ▼';
  };

  const otherCategories = categories.filter(cat => cat.name !== categoryName);

  return (
    <Container fluid="lg" className="py-5">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-5">
        <h1 className="secondary-title mb-4 mb-md-0">{categoryName}</h1>
        
        <div className="d-flex align-items-center gap-2">
          <Form.Control
            type="search"
            placeholder="Search..."
            className="search-input"
            style={{width: '250px'}}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Dropdown>
            <Dropdown.Toggle id="category-page-dropdown" className="dropdown-toggle-pill">
              Change Category
            </Dropdown.Toggle>
            <Dropdown.Menu className="dropdown-menu-glass">
              {otherCategories.map(category => (
                <Dropdown.Item 
                  key={category.name} 
                  as={Link} 
                  to={`/category/${encodeURIComponent(category.name)}`}
                >
                  {category.name}
                </Dropdown.Item>
              ))}
              <Dropdown.Divider />
              <Dropdown.Item as={Link} to="/">
                View All Categories
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : songs.length === 0 ? (
        <p className="text-center text-muted mt-5">No songs found in this category.</p>
      ) : sortedSongs.length > 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Table hover className="song-table">
            <thead>
              <tr>
                <th onClick={() => requestSort('title')} className="sortable-header">
                  Title {getSortIndicator('title')}
                </th>
                <th onClick={() => requestSort('scale')} className="sortable-header">
                  Scale {getSortIndicator('scale')}
                </th>
                <th onClick={() => requestSort('tempo')} className="sortable-header">
                  Tempo {getSortIndicator('tempo')}
                </th>
                <th onClick={() => requestSort('signature')} className="sortable-header">
                  Signature {getSortIndicator('signature')}
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedSongs.map(song => (
                <tr key={song.id} onClick={() => navigate(`/song/${song.id}`)}>
                  <td>{song.title}</td>
                  <td>{song.scale || 'N/A'}</td>
                  <td>{song.tempo ? `${song.tempo} bpm` : 'N/A'}</td>
                  <td>{song.signature || 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </motion.div>
      ) : (
        <p className="text-center text-muted mt-5">No songs match your search for "{searchQuery}".</p>
      )}
    </Container>
  );
}

