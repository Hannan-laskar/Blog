// Computed once when the module loads, not on every render
const YEAR = new Date().getFullYear();

function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="container py-6 text-center text-sm text-gray-500">
        © {YEAR} MERN Blog · A practice project
      </div>
    </footer>
  );
}

export default Footer;
