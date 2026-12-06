import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import BestRoute from "./components/BestRoute";
import Learn from "./components/Learn";
import Home from "./pages/Home";
import Palabra from "./games/palabra/Palabra";
import Concello from "./games/concello/Concello";
import Enxebrismos from "./games/enxebrismos/Enxebrismos";
import Refrans from "./games/refrans/Refrans";
import Grupos from "./games/grupos/Grupos";
import Escaleira from "./games/escaleira/Escaleira";
import Provincias from "./games/provincias/Provincias";
import Sopa from "./games/sopa/Sopa";
import Rios from "./games/rios/Rios";
import NavBar from "./components/NavBar";
import { ToastContainer } from "react-toastify";
import { Analytics } from "@vercel/analytics/react";

function App() {
  return (
    <Router>
      <main className="flex flex-col items-center justify-center w-screen">
        <Analytics />
        <NavBar />
        <ToastContainer theme="dark" position="bottom-center" hideProgressBar />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/ruta" element={<BestRoute />} />
          <Route path="/palabra" element={<Palabra />} />
          <Route path="/concello" element={<Concello />} />
          <Route path="/grupos" element={<Grupos />} />
          <Route path="/escaleira" element={<Escaleira />} />
          <Route path="/provincias" element={<Provincias />} />
          <Route path="/sopa" element={<Sopa />} />
          <Route path="/rios" element={<Rios />} />
          <Route path="/enxebrismos" element={<Enxebrismos />} />
          <Route path="/refrans" element={<Refrans />} />
          <Route path="/concellos" element={<Learn />} />
        </Routes>

        <footer className="mt-10 mb-8 px-4 text-center text-sm max-w-2xl mx-auto flex flex-col gap-2">
          <p>
            Creado por{" "}
            <a
              href="."
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 font-semibold hover:underline"
            >
              sanluisdev
            </a>{" "}
            con fins educativos.
          </p>
          <p className="text-xs">
            🔒 Non usamos cookies nin contas. O teu progreso e as túas
            estatísticas gárdanse só no teu navegador (localStorage) e non
            saen del. Para saber cantas visitas temos usamos Vercel Web
            Analytics, que non usa cookies nin identifica a ninguén.
          </p>
          <p className="text-xs">
            Datos dos concellos: © Instituto Xeográfico Nacional de España.
          </p>
        </footer>
      </main>
    </Router>
  );
}

export default App;
