import React from "react";
import styles from "./contactinfo.module.scss";
import Mailicon from "@/assests/svg/mailicon";
import Callicon from "@/assests/svg/callicon";
import Clockicon from "@/assests/svg/clockicon";
import Location from "@/assests/svg/location";

export default function Contactinfo() {
  return (
    <>
      <div className={styles.contactInfoSection}>
        <div className={styles.container}>
          <div className={styles.topCards}>
            <div className={styles.card}>
              <div className={styles.box}>
                <Mailicon />
              </div>
              <div className={styles.textContent}>
                <p>Email</p>
                <a href="mailto:info@paratechindustries.com">
                  <h3>info@paratechindustries.com</h3>
                </a>
              </div>
            </div>

            <div className={styles.card}>
              <div className={styles.box}>
                <Callicon />
              </div>
              <div className={styles.textContent}>
                <p>Phone</p>
                <a href="tel:+919879533323" target="__blank">
                  <h3>+91 9879533323</h3>
                </a>
              </div>
            </div>

            <div className={styles.card}>
              <div className={styles.box}>
                <Clockicon />
              </div>
              <div className={styles.textContent}>
                <p>Working Hours</p>
                <h3>Mon - sat: 9:00 AM - 9:00 PM</h3>
              </div>
            </div>
          </div>

          <div className={styles.addressCards}>
            <div className={styles.card}>
              <div className={styles.box}>
                <Location />
              </div>
              <div className={styles.textContent}>
                <p>Head Office (Surat)</p>
                <a
                  href="https://maps.google.com/?q=Paratech+Industries+Khatodara+GIDC+Surat+Gujarat+395002"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <h3>
                    Plot No 6, Soma Kanji Ni Wadi, Near Savera Complex,
                    Khatodara GIDC, Surat, Gujarat 395002
                  </h3>
                </a>
              </div>
            </div>

            <div className={styles.card}>
              <div className={styles.box}>
                <Location />
              </div>
              <div className={styles.textContent}>
                <p>Bengaluru Branch</p>
                <a
                  href="https://maps.google.com/?q=10,+9th+Cross+Rd,+GBH+LAYOUT,+Tatanagar,+Devinagar,+Bengaluru,+Karnataka+560092"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <h3>
                    10, 9th Cross Rd, GBH LAYOUT, Tatanagar, Devinagar,
                    Bengaluru, Karnataka 560092
                  </h3>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
