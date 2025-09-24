import { Link } from 'react-router-dom';
import { Container, NavDropdown } from 'react-bootstrap';
import { categories } from '../data'; // Import categories

export default function SecondaryNav({ categoryName }) {
  // Filter out the current category from the dropdown list
  const otherCategories = categories.filter(cat => cat.name !== categoryName);

  return (
    <div className="sticky-top navbar-glass" style={{ top: '60px' }}>
      <Container fluid="lg" className="d-flex justify-content-between align-items-center" style={{ height: '52px' }}>
        <h2 className="fs-5 fw-semibold mb-0">{categoryName}</h2>
        
        <NavDropdown title="Change category" id="category-nav-dropdown" menuVariant={document.documentElement.getAttribute('data-bs-theme')} className="fw-medium">
           {otherCategories.map(category => (
             <NavDropdown.Item 
               key={category.name} 
               as={Link} 
               to={`/category/${encodeURIComponent(category.name)}`}
             >
               {category.name}
             </NavDropdown.Item>
           ))}
           <NavDropdown.Divider />
           <NavDropdown.Item as={Link} to="/">
             View All Categories
           </NavDropdown.Item>
        </NavDropdown>

      </Container>
    </div>
  );
}

