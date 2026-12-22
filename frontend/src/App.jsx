import { BrowserRouter, Routes, Route } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import ConvoyeurDetails from "./pages/ConvoyeurDetails";
import Dashboard from "./pages/Dashboard";
import Convoyeurs from "./pages/Convoyeurs";
import Arrets from "./pages/Arrets";
import Maintenance from "./pages/Maintenance";
import Meteo from "./pages/Meteo";
import Prediction from "./pages/Prediction";
import AIChat from "./components/AIChat";
function App() {
  return (
    <BrowserRouter>

      <div className="app">

        <Sidebar />

        <main className="main-content">

          <Navbar />

          <section className="dashboard-content">

            <Routes>
  <Route path="/" element={<Dashboard />} />
  <Route path="/convoyeurs" element={<Convoyeurs />} />
  <Route path="/convoyeurs/:id" element={<ConvoyeurDetails />} />
  <Route path="/arrets" element={<Arrets />} />
  <Route path="/maintenance" element={<Maintenance />} />
  <Route path="/meteo" element={<Meteo />} />
  <Route path="/prediction" element={<Prediction />} />
</Routes>

          </section>

        </main>

      </div>
<AIChat />
    </BrowserRouter>
  );
}

export default App;