"use client";
import React, { useState, useEffect } from "react";
import styles from "./footer.module.scss";
import Link from "next/link";
import Mailicon from "@/assests/svg/mailicon";
import Callicon from "@/assests/svg/callicon";
import Location from "@/assests/svg/location";
import Arrowicon from "@/assests/svg/arrowicon";
import logo from "@/assests/images/whitelogo.png";
import Image from "next/image";
import Facebook from "@/assests/svg/facebook";
import Instagram from "@/assests/svg/instagram";
import Youtube from "@/assests/svg/youtube";
import { fetchProductsFromSupabase, getProductHref } from "@/data/products";

export default function Footer() {
  const [footerProducts, setFooterProducts] = useState([]);

  useEffect(() => {
    let isMounted = true;
    async function loadProducts() {
      const data = await fetchProductsFromSupabase();
      if (isMounted) {
        setFooterProducts(data || []);
      }
    }
    loadProducts();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <>
      <footer className={styles.footer}>
        <div className={styles.container}>
          <Link href="/" className={styles.logoLink}>
            <div className={styles.logo}>
              <Image src={logo} alt="logo" />
            </div>
          </Link>
          <div className={styles.footerGrid}>
            <div className={styles.brand}>
              <h4>GST : 24BRAPD4073J1Z2</h4>
              <p>
                <Location />
                <a
                  href="https://maps.app.goo.gl/onq4ZxLr1syUwp9j8"
                  target="__blank"
                >
                  Plot No 6, Soma Kanji Ni Wadi, Near Savera Complex, Khatodara
                  Gidc, Surat - 395002, Gujarat, India
                </a>
              </p>
              <p>
                <Mailicon />
                <a href="mailto:info@paratechindustries.com" target="__blank">
                  info@paratechindustries.com
                </a>
              </p>
              <p>
                <Callicon />
                <a href="tel:+919879533323" target="__blank">
                  +91 9879533323
                </a>
              </p>
            </div>

            <div className={styles.links}>
              <h4>Quick Links</h4>
              <ul>
                <li>
                  <Arrowicon />
                  <Link href="/">Home</Link>
                </li>
                <li>
                  <Arrowicon />
                  <Link href="/aboutus">About Us</Link>
                </li>
                <li>
                  <Arrowicon />
                  <Link href="/companyprofile">Company Profile</Link>
                </li>
                <li>
                  <Arrowicon />
                  <Link href="/blog">Blog</Link>
                </li>
                <li>
                  <Arrowicon />
                  <Link href="/contactus">Contact Us</Link>
                </li>
              </ul>
            </div>

            <div className={styles.products}>
              <h4>OUR LASER MACHINES</h4>
              <ul>
                {footerProducts.map((prod) => (
                  <li key={prod.id}>
                    <Arrowicon />
                    <Link href={getProductHref(prod.slug)}>{prod.name}</Link>
                  </li>
                ))}
                <li>
                  <Arrowicon />
                  <Link href="/laser-marking-machine">Laser Marking Machine</Link>
                </li>
              </ul>
            </div>
          </div>

          <div className={styles.extra}>
            <h4>Follow Us</h4>
            <div className={styles.social}>
              <a href="https://www.facebook.com/share/1FxiLQUGio/">
                <Facebook />
              </a>
              <a href="https://www.instagram.com/paratechindustries/">
                <Instagram />
              </a>
              <a href="https://www.youtube.com/@paratechindustries">
                <Youtube />
              </a>
            </div>
          </div>

          <div className={styles.footerBottom}>
            <p>© 2027 Paratech Industries Company. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
