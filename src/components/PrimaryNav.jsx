import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Navbar, Container, Nav, Button } from 'react-bootstrap';
import ThemeToggle from './ThemeToggle';
import { supabase } from '../supabaseClient';
import { LogOut } from 'lucide-react';

export default function PrimaryNav() {
  const location = useLocation();
  const [session, setSession] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <Navbar expand="lg" className="sticky-top navbar-glass">
      <Container fluid="lg">
        <Navbar.Brand as={Link} to="/" className="fs-4 fw-bold text-indigo-600 dark:text-indigo-400">
          FTC Songs
        </Navbar.Brand>
        
        <Nav className="ms-auto d-flex flex-row align-items-center">
          <Nav.Link as={Link} to="/" active={location.pathname === '/'} className="fw-medium me-2">
            Home
          </Nav.Link>
          <Nav.Link as={Link} to="/search" active={location.pathname === '/search'} className="fw-medium me-2">
            Search
          </Nav.Link>
          
          {session ? (
            <>
              <Nav.Link as={Link} to="/add-song" active={location.pathname === '/add-song'} className="fw-medium me-2">
                Add Song
              </Nav.Link>
              <Nav.Link as={Link} to="/manage-songs" active={location.pathname === '/manage-songs'} className="fw-medium me-2">
                Manage
              </Nav.Link>
              <Button variant="link" className="nav-link fw-medium me-2" onClick={handleLogout}>
                <LogOut size={16} className="me-1"/> Log Out
              </Button>
            </>
          ) : (
            <Nav.Link as={Link} to="/login" active={location.pathname === '/login'} className="fw-medium me-2">
              Log In
            </Nav.Link>
          )}

          <ThemeToggle />
        </Nav>
      </Container>
    </Navbar>
  );
}