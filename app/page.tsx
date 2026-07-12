import "./page.css";

export default function Home() {
  return (
    <main>

      <section className="hero">

        <div className="hero-content">
          <h1>
            Welcome to <span>AgriRakshak</span>
          </h1>

          <p>
            Smart farming solution for farmers.
            Detect crop diseases, check weather,
            and get better farming decisions using AI.
          </p>

          <button>
            Start Farming Smartly
          </button>
        </div>

        <div className="hero-image">
          🌾
        </div>

      </section>


      <section className="doctor">

        <h2>🤖 AI Crop Doctor</h2>

        <p>
          Upload crop image and get AI disease detection.
        </p>

        <div className="doctor-card">

          <div>
            <h3>📷 Upload Crop Image</h3>
            <p>
              Check crop health using Artificial Intelligence.
            </p>
            <button>
              Upload Image
            </button>
          </div>


          <div>
            <h3>🌿 Crop Analysis</h3>
            <p>
              Disease detection and farming advice will appear here.
            </p>
          </div>

        </div>

      </section>


      <section className="weather">

        <h2>🌦️ Smart Weather</h2>

        <p>
          Get weather updates to plan your farming activities.
        </p>

        <div className="weather-card">

          <h3>Today's Weather</h3>

          <p>☀️ Temperature: 28°C</p>
          <p>💧 Humidity: 65%</p>
          <p>🌧️ Rain Chance: 20%</p>

        </div>

      </section><section></section>


<section className="mandi">

  <h2>💰 Mandi Rates</h2>

  <p>
    Check today's crop market prices.
  </p>

  <div className="mandi-card">

    <h3>🌾 Wheat</h3>
    <p>₹2450 / Quintal</p>

    <h3>🌽 Corn</h3>
    <p>₹2100 / Quintal</p>

    <h3>🥔 Potato</h3>
    <p>₹1800 / Quintal</p>

  </div>

</section><section className="features">

  <h2>🚜 Smart Farming Features</h2>

  <p>
    Everything a farmer needs for better crop management.
  </p>


  <div className="feature-box">


    <div>
      <h3>🌱 Crop Monitoring</h3>
      <p>
        Track crop health and get farming suggestions.
      </p>
    </div>


    <div>
      <h3>🤖 AI Disease Detection</h3>
      <p>
        Detect crop problems early with AI technology.
      </p>
    </div>


    <div>
      <h3>🌦️ Weather Alerts</h3>
      <p>
        Get updates to plan irrigation and farming work.
      </p>
    </div>


    <div>
      <h3>📈 Market Updates</h3>
      <p>
        Know crop prices and make better selling decisions.
      </p>
    </div>


  </div>

</section><section className="contact">

  <h2>📞 Contact AgriRakshak</h2>

  <p>
    Need help with farming? Connect with our support team.
  </p>

  <div className="contact-box">

    <h3>🌱 Farmer Support</h3>

    <p>
      Get AI farming advice and crop solutions.
    </p>

    <button>
      Contact Us
    </button>

  </div>

</section>


<footer className="footer">

  <h3>🌾 AgriRakshak</h3>

  <p>
    Smart farming solution for a better tomorrow.
  </p>

  <p>
    © 2026 AgriRakshak. All rights reserved.
  </p>
<nav className="navbar">

  <h2>🌾 AgriRakshak</h2>

  <div>
    <a href="#">Home</a>
    <a href="#">AI Doctor</a>
    <a href="#">Weather</a>
    <a href="#">Contact</a>
  </div>

</nav>
</footer></main>
);
}