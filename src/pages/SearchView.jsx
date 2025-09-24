import { useState, useMemo } from 'react';
import { supabase } from '../supabaseClient';
import { Container, Form, Button, Row, Col, Alert, Spinner } from 'react-bootstrap';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import SongCard from '../components/SongCard'; // Assuming SongCard exists

export default function SearchView() {
  const [searchQuery, setSearchQuery] = useState('');
  const [songCount, setSongCount] = useState(1);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResults([]);
    setError(null);

    if (!searchQuery.trim()) {
      setError('Please enter a word to search for.');
      setLoading(false);
      return;
    }

    try {
      // Fetch all songs containing the search word
      const { data, error } = await supabase
        .from('songs')
        .select('*')
        .ilike('lyrics', `%${searchQuery}%`);

      if (error) throw error;
      
      // Group results by category and get the specified count
      const groupedResults = data.reduce((acc, song) => {
        if (!acc[song.category]) {
          acc[song.category] = [];
        }
        acc[song.category].push(song);
        return acc;
      }, {});

      const finalResults = Object.keys(groupedResults).map(category => ({
        category,
        songs: groupedResults[category].slice(0, songCount),
      }));

      setResults(finalResults);
    } catch (err) {
      console.error('Search error:', err);
      setError('An error occurred during the search. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const hasResults = useMemo(() => {
    return results.some(category => category.songs.length > 0);
  }, [results]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <Container fluid="lg" className="py-5">
        <h1 className="secondary-title text-center mb-4">Search Lyrics</h1>

        <Form onSubmit={handleSearch} className="mb-5 apple-card p-4">
          <Row className="g-3 align-items-end">
            <Col xs={12} md={6}>
              <Form.Label>Search for a word:</Form.Label>
              <Form.Control
                type="text"
                placeholder="e.g., amaidhi"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </Col>
            <Col xs={12} md={3}>
              <Form.Label>Songs per category:</Form.Label>
              <Form.Control
                type="number"
                min="1"
                value={songCount}
                onChange={(e) => setSongCount(e.target.value)}
              />
            </Col>
            <Col xs={12} md={3}>
              <Button 
                variant="primary" 
                type="submit" 
                className="w-100 pill-button d-flex align-items-center justify-content-center"
                disabled={loading}
              >
                {loading ? (
                  <Spinner animation="border" size="sm" className="me-2" />
                ) : (
                  <>
                    <Search size={16} className="me-2" />
                    Search
                  </>
                )}
              </Button>
            </Col>
          </Row>
        </Form>
        
        {error && <Alert variant="danger" className="text-center">{error}</Alert>}

        {loading ? (
          <div className="d-flex justify-content-center p-5">
            <Spinner animation="border" variant="primary" />
          </div>
        ) : hasResults ? (
          <Row className="g-5">
            {results.map(categoryGroup => (
              <Col xs={12} key={categoryGroup.category}>
                <h2 className="fs-4 fw-semibold mb-3">{categoryGroup.category}</h2>
                <div className="d-grid gap-3">
                  {categoryGroup.songs.map(song => (
                    <SongCard key={song.id} song={song} />
                  ))}
                </div>
              </Col>
            ))}
          </Row>
        ) : (
          !error && <p className="text-center text-muted mt-5">Enter a word to find matching songs in your database.</p>
        )}
      </Container>
    </motion.div>
  );
}