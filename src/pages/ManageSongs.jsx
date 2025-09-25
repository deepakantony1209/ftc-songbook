import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { Container, Table, Button, Form, Alert, Spinner, Modal, Row, Col } from 'react-bootstrap';
import { motion } from 'framer-motion';
import { Edit, Save, Trash2, Download } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import { categories } from '../data';

// Dropdown options for Key and Mode
const keyOptions = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#', 'F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb'];
const modeOptions = ['Major', 'Minor'];
const signatureOptions = ['4/4', '3/4', '6/8', '2/4', '12/8', '5/4'];

// Helper function to sanitize the string for a URL-safe file path
const sanitizeStringForUrl = (str) => {
  return str.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
};

export default function ManageSongs() {
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [currentSong, setCurrentSong] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(null);
  const [newPptFile, setNewPptFile] = useState(null);
  const [newMp3File, setNewMp3File] = useState(null);

  useEffect(() => {
    fetchSongs();
  }, []);

  const fetchSongs = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setError("You must be logged in to manage songs.");
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from('songs')
      .select('*');

    if (error) {
      setError(error.message);
    } else {
      setSongs(data);
    }
    setLoading(false);
  };

  const handleEdit = (song) => {
    setCurrentSong(song);
    setEditFormData({
      title: song.title,
      lyrics: song.lyrics,
      category: song.category,
      scale: song.scale || '',
      tempo: song.tempo || '',
      signature: song.signature || '',
    });
    setNewPptFile(null);
    setNewMp3File(null);
    setShowModal(true);
  };

  const handleChange = (e) => {
    setEditFormData({
      ...editFormData,
      [e.target.name]: e.target.value,
    });
  };

  const handleFileChange = (e, fileType) => {
    if (fileType === 'ppt') {
      setNewPptFile(e.target.files[0]);
    } else if (fileType === 'mp3') {
      setNewMp3File(e.target.files[0]);
    }
  };

  const handleSave = async (songId) => {
    setIsSaving(true);
    setError(null);

    let pptUrl = currentSong.ppt_url;
    let audioUrl = currentSong.audio_url;

    try {
      const sanitizedCategory = sanitizeStringForUrl(editFormData.category);
      
      // Conditionally upload new PPT file
      if (newPptFile) {
        if (currentSong.ppt_url) {
          const oldFilePath = currentSong.ppt_url.split('/storage/v1/object/public/songs/')[1];
          await supabase.storage.from('songs').remove([oldFilePath]);
        }
        const pptFilePath = `${sanitizedCategory}/${Date.now()}_${newPptFile.name}`;
        const { error: pptError } = await supabase.storage.from('songs').upload(pptFilePath, newPptFile);
        if (pptError) throw pptError;
        const { data: { publicUrl } } = supabase.storage.from('songs').getPublicUrl(pptFilePath);
        pptUrl = publicUrl;
      }

      // Conditionally upload new MP3 file
      if (newMp3File) {
        if (currentSong.audio_url) {
          const oldFilePath = currentSong.audio_url.split('/storage/v1/object/public/songs/')[1];
          await supabase.storage.from('songs').remove([oldFilePath]);
        }
        const mp3FilePath = `${sanitizedCategory}/${Date.now()}_${newMp3File.name}`;
        const { error: mp3Error } = await supabase.storage.from('songs').upload(mp3FilePath, newMp3File);
        if (mp3Error) throw mp3Error;
        const { data: { publicUrl } } = supabase.storage.from('songs').getPublicUrl(mp3FilePath);
        audioUrl = publicUrl;
      }
      
      // Create the object for Supabase, ensuring correct data types.
      const finalData = { 
        ...editFormData, 
        // Explicitly parse tempo to a number. If it's empty, send null.
        tempo: editFormData.tempo ? parseInt(editFormData.tempo, 10) : null,
        scale: editFormData.scale, 
        ppt_url: pptUrl, 
        audio_url: audioUrl 
      };

      const { error: updateError } = await supabase
        .from('songs')
        .update(finalData)
        .eq('id', songId);
      
      if (updateError) throw updateError;
      
      setShowModal(false);
      fetchSongs();
    } catch (err) {
      console.error("Error saving song:", err);
      setError(`Failed to save changes: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (songId) => {
    if (window.confirm('Are you sure you want to delete this song?')) {
      setIsDeleting(songId);
      const { error } = await supabase
        .from('songs')
        .delete()
        .eq('id', songId);
      
      if (error) {
        setError(`Failed to delete song: ${error.message}`);
      } else {
        setSongs(songs.filter(s => s.id !== songId));
      }
      setIsDeleting(null);
    }
  };
  
  const getScaleComponents = (scaleString) => {
    if (!scaleString) return { key: '', mode: '' };
    const parts = scaleString.split(' ');
    if (parts.length < 2) return { key: parts[0], mode: '' };
    return { key: parts[0], mode: parts[1] };
  };

  const handleScaleChange = (e, part) => {
    const { key, mode } = getScaleComponents(editFormData.scale);
    let newScale = '';
    if (part === 'key') {
      newScale = e.target.value + (mode ? ' ' + mode : '');
    } else {
      newScale = (key ? key + ' ' : '') + e.target.value;
    }
    setEditFormData({ ...editFormData, scale: newScale });
  };
  
  if (loading) return <div className="py-5"><LoadingSpinner /></div>;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <Container fluid="lg" className="py-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h1 className="secondary-title mb-0">Manage Songs</h1>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        <Table hover responsive className="song-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Scale</th>
              <th>Tempo</th>
              <th>Signature</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {songs.map(song => (
              <tr key={song.id}>
                <td>{song.title}</td>
                <td>{song.category}</td>
                <td>{song.scale}</td>
                <td>{song.tempo}</td>
                <td>{song.signature}</td>
                <td className="text-end">
                  <div className="d-flex justify-content-end gap-2">
                    <Button variant="primary" size="sm" onClick={() => handleEdit(song)}>
                      <Edit size={16} />
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => handleDelete(song.id)} disabled={isDeleting === song.id}>
                      {isDeleting === song.id ? <Spinner animation="border" size="sm" /> : <Trash2 size={16} />}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Container>

      {/* Edit Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Edit Song</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Song Title</Form.Label>
              <Form.Control
                type="text"
                name="title"
                value={editFormData.title || ''}
                onChange={handleChange}
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Lyrics</Form.Label>
              <Form.Control
                as="textarea"
                rows={10}
                name="lyrics"
                value={editFormData.lyrics || ''}
                onChange={handleChange}
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Category</Form.Label>
              <Form.Select
                name="category"
                value={editFormData.category || ''}
                onChange={handleChange}
              >
                {categories.map((cat) => (
                  <option key={cat.name} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            
            <Row className="mb-3">
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Tempo (bpm)</Form.Label>
                  <Form.Control
                    type="number"
                    name="tempo"
                    placeholder="e.g., 120"
                    value={editFormData.tempo || ''}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Scale</Form.Label>
                  <Row className="g-1">
                    <Col>
                      <Form.Select
                        value={getScaleComponents(editFormData.scale).key}
                        onChange={(e) => handleScaleChange(e, 'key')}
                      >
                        <option value="">Key</option>
                        {keyOptions.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </Form.Select>
                    </Col>
                    <Col>
                      <Form.Select
                        value={getScaleComponents(editFormData.scale).mode}
                        onChange={(e) => handleScaleChange(e, 'mode')}
                      >
                        <option value="">Mode</option>
                        {modeOptions.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </Form.Select>
                    </Col>
                  </Row>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Signature</Form.Label>
                  <Form.Select
                    name="signature"
                    value={editFormData.signature || ''}
                    onChange={handleChange}
                  >
                    <option value="">Select Signature</option>
                    {signatureOptions.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            
            <Form.Group className="mb-3">
              <Form.Label>
                Update PowerPoint File (.ppt, .pptx)
                {currentSong?.ppt_url && (
                    <a href={currentSong.ppt_url} target="_blank" rel="noopener noreferrer" className="ms-2 text-primary" style={{fontSize: '0.8rem'}}>
                        (Current File) <Download size={12} />
                    </a>
                )}
              </Form.Label>
              <Form.Control
                type="file"
                accept=".ppt,.pptx"
                onChange={(e) => handleFileChange(e, 'ppt')}
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>
                Update Audio File (.mp3)
                {currentSong?.audio_url && (
                    <a href={currentSong.audio_url} target="_blank" rel="noopener noreferrer" className="ms-2 text-primary" style={{fontSize: '0.8rem'}}>
                        (Current File) <Download size={12} />
                    </a>
                )}
              </Form.Label>
              <Form.Control
                type="file"
                accept=".mp3"
                onChange={(e) => handleFileChange(e, 'mp3')}
              />
            </Form.Group>

          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={() => handleSave(currentSong.id)} disabled={isSaving}>
            {isSaving ? <Spinner animation="border" size="sm" /> : <><Save size={16} className="me-2" /> Save Changes</>}
          </Button>
        </Modal.Footer>
      </Modal>
    </motion.div>
  );
}
