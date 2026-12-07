import { Link } from 'react-router-dom';
import { FooterBotanical } from './HandDrawnDetails';

export default function Footer() {
  return (
    <footer className="ab-footer py-4 mt-auto">
      <div className="container position-relative">
        <div className="d-flex align-items-center justify-content-between gap-3">
          <div className="d-none d-md-block">
            <FooterBotanical />
          </div>

          <div className="mx-auto text-center">
            <div className="d-flex flex-wrap align-items-center justify-content-center gap-3 fs-6">
              <a
                href="https://instagram.com/aromabakess"
                target="_blank"
                rel="noreferrer"
                className="d-inline-flex align-items-center gap-2"
              >
                <i className="bi bi-instagram" />
                <span>@aromabakess</span>
              </a>
              <span className="opacity-50 d-none d-sm-inline">|</span>
              <a
                href="tel:03302211444"
                className="d-inline-flex align-items-center gap-2"
              >
                <i className="bi bi-telephone-fill" />
                <span>03302211444</span>
              </a>
            </div>
            <div className="small opacity-75 mt-2">
              Aroma Bakes &middot;{' '}
              {/* <Link to="/admin" className="opacity-75">
                Admin Panel
              </Link> */}
            </div>
          </div>

          <div className="d-none d-md-block">
            <FooterBotanical flip />
          </div>
        </div>
      </div>
    </footer>
  );
}
