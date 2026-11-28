import {
  ArrowForward,
  Checkroom,
  FavoriteBorder,
  PlaceOutlined,
  ShoppingBagOutlined,
} from '@mui/icons-material'

const categories = ['Vêtements', 'Chaussures', 'Chapeaux', 'Montres']

function Footer({ onCategory, onNavigate, user }) {
  return (
    <footer className="site-footer">
      <span aria-hidden="true" className="footer-orb footer-orb-one" />
      <span aria-hidden="true" className="footer-orb footer-orb-two" />
      <div className="footer-topline">
        <span className="footer-eyebrow">Le style d’ici, à portée de clic</span>
        <span className="footer-location"><PlaceOutlined /> Burundi</span>
      </div>

      <div className="footer-content">
        <section className="footer-about">
          <button
            aria-label="BerwaConnect, retourner à l’accueil"
            className="footer-brand"
            onClick={() => onNavigate('Accueil')}
            type="button"
          >
            <span className="footer-brand-icon"><Checkroom /></span>
            <span>Berwa<span>Connect</span></span>
          </button>
          <p>
            Découvrez les tendances, partagez vos trouvailles et donnez de la
            visibilité aux vendeurs d’ici.
          </p>
          <div className="footer-community">
            <span aria-hidden="true" className="footer-community-dot" />
            Une communauté qui avance ensemble
          </div>
        </section>

        <nav aria-label="Catégories de produits" className="footer-links">
          <h2>À découvrir</h2>
          {categories.map((category) => (
            <button key={category} onClick={() => onCategory(category)} type="button">
              {category}<ArrowForward />
            </button>
          ))}
        </nav>

        <nav aria-label="Navigation du compte" className="footer-links">
          <h2>Votre espace</h2>
          <button onClick={() => onNavigate('Accueil')} type="button">
            Accueil<ArrowForward />
          </button>
          <button onClick={() => onNavigate('Panier')} type="button">
            Mon panier<ArrowForward />
          </button>
          <button onClick={() => onNavigate('Mes commandes')} type="button">
            Mes commandes<ArrowForward />
          </button>
          <button onClick={() => onNavigate(user ? 'Profil' : 'Connexion')} type="button">
            {user ? 'Mon profil' : 'Se connecter'}<ArrowForward />
          </button>
        </nav>

        <section className="footer-discover">
          <span className="footer-discover-icon"><ShoppingBagOutlined /></span>
          <h2>Le prochain coup de cœur est ici.</h2>
          <p>Parcourez les annonces et trouvez votre prochain style.</p>
          <button onClick={() => onNavigate('Explorer')} type="button">
            Explorer les annonces<ArrowForward />
          </button>
        </section>
      </div>

      <div className="footer-bottom">
        <span>© BerwaConnect. Tous droits réservés.</span>
        <span className="footer-made-local">
          Pensé pour la communauté <FavoriteBorder aria-label="avec le cœur" />
        </span>
      </div>
    </footer>
  )
}

export default Footer
