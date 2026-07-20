import { Link } from 'react-router-dom';

export default function Header() {
  return (
    <header className="header">
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link to="/">
            <img src="/images/generated-image (1).png" alt="Logo" className="header-logo" />
          </Link>
        </div>
      </div>
      <div className="hanging-container">
        <div className="chain"></div>
        <Link to="/producer">
          <div
            className="publish-icon"
            title="Publish Message"
            style={{
              backgroundImage: "url('/images/1c36253e-44dc-45dc-8f7e-14d51bea4544.png')",
              backgroundSize: 'contain',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'center',
            }}
          />
        </Link>
      </div>
    </header>
  );
}
