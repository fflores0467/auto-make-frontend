import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { logout } from '../auth';

import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import { LinkContainer } from 'react-router-bootstrap';

export const Header = () => {
  const user = useSelector((state: RootState) => state.user);
  return (
    <Navbar expand="lg" className="bg-body-tertiary">
      <Container fluid>
        <Navbar.Brand><LinkContainer to="/"><Nav.Link>AutoMake</Nav.Link></LinkContainer></Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <LinkContainer to="/home">
              <Nav.Link>Home</Nav.Link>
            </LinkContainer>
            <LinkContainer to="/setup/schedule">
              <Nav.Link>Set Up</Nav.Link>
            </LinkContainer>
            <LinkContainer to="/manage">
              <Nav.Link >Manage</Nav.Link>
            </LinkContainer>
            <LinkContainer to="/alerts">
              <Nav.Link >Alerts</Nav.Link>
            </LinkContainer>
            {user.id > 0 && (
              <LinkContainer to="/settings">
                <Nav.Link>Settings</Nav.Link>
              </LinkContainer>
            )}
            {user.is_admin && (
              <LinkContainer to="/users">
                <Nav.Link>Users</Nav.Link>
              </LinkContainer>
            )}
          </Nav>
          {/* Add User Info to the Right */}
          <Nav className="ms-auto">
            {user.id > 0 ? (
              <>
                <Navbar.Text className="me-2">{user.username}</Navbar.Text>
                <Nav.Link as="button" className="btn btn-link text-start" onClick={logout}>Log out</Nav.Link>
              </>
            ) : (
              <Navbar.Text>Not logged in</Navbar.Text>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};
