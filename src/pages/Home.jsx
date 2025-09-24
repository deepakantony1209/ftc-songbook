import { Link } from 'react-router-dom';
import { Container, Row, Col } from 'react-bootstrap';
import { motion } from 'framer-motion';
import { categories } from '../data'; // Import from the new data file

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } },
};

export default function Home() {
  return (
    <Container fluid="lg" className="py-5 text-center">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-5"
      >
        <h1 className="main-title display-2 p-2 fw-semibold">Welcome!</h1>
        <p className="mt-3">Select a category to discover and listen to the songs.</p>
      </motion.div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <Row className="g-3">
          {categories.map(category => {
            const Icon = category.icon;
            return (
              <Col key={category.name} xs={12} sm={6} md={4} lg={3}>
                <motion.div variants={itemVariants} className="h-100">
                  <Link to={`/category/${encodeURIComponent(category.name)}`} className="text-decoration-none">
                    <div className="p-4 h-100 d-flex flex-column align-items-center justify-content-center apple-card">
                      <Icon className="category-icon mb-3" />
                      <h2 className="category-card-title">{category.name}</h2>
                    </div>
                  </Link>
                </motion.div>
              </Col>
            );
          })}
        </Row>
      </motion.div>
    </Container>
  );
}

