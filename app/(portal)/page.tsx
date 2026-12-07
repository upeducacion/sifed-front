import HeroSection from "@/components/home/hero-section";
import InstitutionalShowcase from "@/components/home/institutional-showcase";
import { NewsCollage } from "@/components/portal/news/news-collage";
import PosgradoSection from "@/components/home/posgrado-section";
import InfoSection from "@/components/home/info-section";
import FAQSection from "@/components/home/faq-section";
import SocialHubSection from "@/components/home/social-hub-section";
import SustentacionesSection from "@/components/home/sustentaciones-section";

export default function Home() {
  return (
    <>
      <HeroSection />

      {/* SECCION NOTICIAS */}
      <NewsCollage />
      
      {/* PRÓXIMAS SUSTENTACIONES (se oculta si no hay ninguna) */}
      <SustentacionesSection />

      {/* VITRINA INSTITUCIONAL */}
      <InstitutionalShowcase />

      {/* OFERTA ACADÉMICA */}
      <PosgradoSection />
      
      {/* PARA ESTUDIANTES Y POSTULANTES */}
      <InfoSection />

      {/* AULA VIRTUAL Y REDES */}
      <SocialHubSection />

      <FAQSection />
    </>
  );
}