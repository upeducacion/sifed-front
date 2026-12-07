import HeroSection from "@/components/home/hero-section";
import InstitutionalShowcase from "@/components/home/institutional-showcase";
import { NewsCollage } from "@/components/portal/news/news-collage";
import PosgradoSection from "@/components/home/posgrado-section";
import InfoSection from "@/components/home/info-section";
import FAQSection from "@/components/home/faq-section";
import SocialHubSection from "@/components/home/social-hub-section";
import NewsPopupModal from "@/components/home/news-popup-modal";
import SustentacionesSection from "@/components/home/sustentaciones-section";
import { NoticiaService } from "@/lib/services/noticia-service";
import { Noticia } from "@/types/noticia";

export default async function Home() {
  let popupNoticias: Noticia[] = [];

  try {
    const response = await NoticiaService.getAllPublic(1);
    const noticias = Array.isArray(response) ? response : (response?.data || []);

    popupNoticias = noticias.filter(
      (noticia) => noticia.estado === "publicado" && noticia.destacada
    );
  } catch (error) {
    console.error("Failed to fetch popup news on home:", error);
  }

  return (
    <>
    
      <NewsPopupModal noticias={popupNoticias} />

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