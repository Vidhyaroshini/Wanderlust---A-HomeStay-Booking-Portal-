import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

export default function About() {
  return (
    <>
      <Navbar/>
      <div style={{ maxWidth: "900px", margin: "40px auto", padding: "20px" }}>
        <h1 style={{ marginBottom: "20px" }}>About Wanderlust</h1>

        <p style={{ lineHeight: "1.6", marginBottom: "15px" }}>
          Wanderlust is a platform that helps travelers discover unique places
          to stay around the world — from modern city apartments to peaceful
          countryside homes.
        </p>

        <p style={{ lineHeight: "1.6", marginBottom: "15px" }}>
          What makes Wanderlust special is our focus on{" "}
          <strong>village stays</strong>. Travelers can experience authentic
          rural life by staying in homes hosted by local villagers. It’s not
          just a stay — it’s a cultural experience.
        </p>

        <p style={{ lineHeight: "1.6", marginBottom: "15px" }}>
          Guests can explore traditions, enjoy homemade food, and connect with
          nature, while hosts get the opportunity to share their lifestyle and
          earn income.
        </p>

        <p style={{ lineHeight: "1.6" }}>
          Our mission is to promote sustainable tourism and support local
          communities by connecting travelers with real, meaningful experiences.
        </p>
      </div>
    </>
  );
}
