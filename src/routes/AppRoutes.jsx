import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import HomePage from '../pages/HomePage.jsx';
import AboutPage from '../pages/AboutPage.jsx';
import MilestonesLegacyPage from '../pages/MilestonesLegacyPage.jsx';
import ClinicalExcellencePage from '../pages/ClinicalExcellencePage.jsx';
import EthicalHealthcarePage from '../pages/EthicalHealthcarePage.jsx';
import DoctorsPage from '../pages/DoctorsPage.jsx';
import TreatmentsPage from '../pages/TreatmentsPage.jsx';
import OralPathologyPage from '../pages/OralPathologyPage.jsx';
import FractionalCo2LaserPage from '../pages/FractionalCo2LaserPage.jsx';
import GfcHairPage from '../pages/GfcHairPage.jsx';
import CryoSculptingPage from '../pages/CryoSculptingPage.jsx';
import HairTransplantPage from '../pages/HairTransplantPage.jsx';
import MedicalTourismPage from '../pages/MedicalTourismPage.jsx';
import EventsPage from '../pages/EventsPage.jsx';
import BlogsPage from '../pages/BlogsPage.jsx';
import BlogDetailsPage from '../pages/BlogDetailsPage.jsx';
import ReviewsPage from '../pages/ReviewsPage.jsx';
import VideoTestimonialsPage from '../pages/VideoTestimonialsPage.jsx';
import CareersPage from '../pages/CareersPage.jsx';
import ContactPage from '../pages/ContactPage.jsx';
import DrBladbinPage from '../pages/leadership/DrBladbinPage.jsx';
import DrBinilaPage from '../pages/leadership/DrBinilaPage.jsx';
import DrPrabinPage from '../pages/leadership/DrPrabinPage.jsx';
import TreatmentDetailPage from '../pages/TreatmentDetailPage.jsx';
import DentalImplantsPage from '../pages/DentalImplantsPage.jsx';
import RootCanalTreatmentPage from '../pages/RootCanalTreatmentPage.jsx';
import TeamPage from '../pages/TeamPage.jsx';

import CrownsBridgesPage from '../pages/CrownsBridgesPage.jsx';
import SmileStoriesPage from '../pages/SmileStoriesPage.jsx';
import SmileTransformationsPage from '../pages/SmileTransformationsPage.jsx';
import CosmeticResurfacingPage from '../pages/CosmeticResurfacingPage.jsx';
import HairRegrowthResultsPage from '../pages/HairRegrowthResultsPage.jsx';
import BodyContouringCasesPage from '../pages/BodyContouringCasesPage.jsx';
import DentalCampsPage from '../pages/DentalCampsPage.jsx';
import JerushalignePage from '../pages/JerushalignePage.jsx';
import MetalBracesPage from '../pages/MetalBracesPage.jsx';
import AdminStaffProfiles from '../admin/pages/AdminStaffProfiles.jsx';
import EditorialStandardsPage from '../pages/EditorialStandardsPage.jsx';
import TermsConditionsPage from '../pages/TermsConditionsPage.jsx';
import PrivacyPolicyPage from '../pages/PrivacyPolicyPage.jsx';
import TechnologiesPage from '../pages/TechnologiesPage.jsx';
import RemovablePartialDenturesPage from '../pages/RemovablePartialDenturesPage.jsx';
import PediatricDentalCarePage from '../pages/PediatricDentalCarePage.jsx';
import PedoExtractionsPage from '../pages/PedoExtractionsPage.jsx';
import PitFissureSealantsPage from '../pages/PitFissureSealantsPage.jsx';
import ToothJewelleryPage from '../pages/ToothJewelleryPage.jsx';
import CeramicBracesPage from '../pages/CeramicBracesPage.jsx';
import LingualBracesPage from '../pages/LingualBracesPage.jsx';
import SelfLigatingBracesPage from '../pages/SelfLigatingBracesPage.jsx';
import SmileDesigningPage from '../pages/SmileDesigningPage.jsx';
import VeneersLaminatesPage from '../pages/VeneersLaminatesPage.jsx';
import MetalPostCorePage from '../pages/MetalPostCorePage.jsx';
import HabitBreakingAppliancesPage from '../pages/HabitBreakingAppliancesPage.jsx';
import GeriatricDentalCarePage from '../pages/GeriatricDentalCarePage.jsx';
import DenturesPage from '../pages/DenturesPage.jsx';
import FixedPartialDenturesPage from '../pages/FixedPartialDenturesPage.jsx';
import OralCancerScreeningPage from '../pages/OralCancerScreeningPage.jsx';
import ScalingCurettagePage from '../pages/ScalingCurettagePage.jsx';
import FlapSurgeryPage from '../pages/FlapSurgeryPage.jsx';
import FibrePostCorePage from '../pages/FibrePostCorePage.jsx';
import BoneGraftingPage from '../pages/BoneGraftingPage.jsx';
import CrownLengtheningPage from '../pages/CrownLengtheningPage.jsx';
import CystTumourSurgeryPage from '../pages/CystTumourSurgeryPage.jsx';
import WisdomToothRemovalPage from '../pages/WisdomToothRemovalPage.jsx';
import CleftLipPalateSurgeryPage from '../pages/CleftLipPalateSurgeryPage.jsx';
import TmjDiagnosisTreatmentPage from '../pages/TmjDiagnosisTreatmentPage.jsx';
import TmjAppliancesPage from '../pages/TmjAppliancesPage.jsx';
import SoftSplintsPage from '../pages/SoftSplintsPage.jsx';
import HardSplintsPage from '../pages/HardSplintsPage.jsx';
import NightGuardsPage from '../pages/NightGuardsPage.jsx';
import BotoxTmjDisordersPage from '../pages/BotoxTmjDisordersPage.jsx';
import OralDiseaseManagementPage from '../pages/OralDiseaseManagementPage.jsx';
import PrecancerousOralLesionsPage from '../pages/PrecancerousOralLesionsPage.jsx';
import SurgicalExtrusionPage from '../pages/SurgicalExtrusionPage.jsx';
import ApexificationPage from '../pages/ApexificationPage.jsx';
import MultipleVisitRootCanalPage from '../pages/MultipleVisitRootCanalPage.jsx';
import DentalHealthCampsPage from '../pages/DentalHealthCampsPage.jsx';
import OralHealthCarePage from '../pages/OralHealthCarePage.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/about/milestones-legacy" element={<MilestonesLegacyPage />} />
      <Route path="/about/clinical-excellence" element={<ClinicalExcellencePage />} />
      <Route path="/about/ethical-healthcare" element={<EthicalHealthcarePage />} />
      <Route path="/doctors" element={<DoctorsPage />} />
      <Route path="/find-doctors" element={<DoctorsPage />} />
      <Route path="/find-doctor" element={<Navigate to="/find-doctors" replace />} />
      <Route path="/find-a-doctor" element={<Navigate to="/find-doctors" replace />} />
      <Route path="/meet-our-doctors" element={<Navigate to="/find-doctors" replace />} />
      <Route path="/technologies" element={<TechnologiesPage />} />
      <Route path="/advanced-technologies" element={<Navigate to="/technologies" replace />} />
      <Route path="/about/technologies" element={<Navigate to="/technologies" replace />} />
      <Route path="/treatments" element={<TreatmentsPage />} />
      <Route path="/medical-services" element={<TreatmentsPage />} />
      <Route path="/medical-services/" element={<TreatmentsPage />} />
      <Route path="/medical-services/:id" element={<TreatmentDetailPage />} />

      {/* ─── DENTAL CARE ROOT & SUBCATEGORY FILTER REDIRECTS ─── */}
      <Route path="/dental-care" element={<Navigate to="/treatments?category=dental" replace />} />
      <Route path="/dental-care/" element={<Navigate to="/treatments?category=dental" replace />} />
      <Route path="/dental-care/kids-dentistry" element={<Navigate to="/treatments?category=dental&sub=Kids%20Dentistry%20%2F%20Pedodontics" replace />} />
      <Route path="/dental-care/kids-dentistry/" element={<Navigate to="/treatments?category=dental&sub=Kids%20Dentistry%20%2F%20Pedodontics" replace />} />
      <Route path="/dental-care/geriatric-dentistry" element={<Navigate to="/treatments?category=dental&sub=Geriatric%20Dentistry" replace />} />
      <Route path="/dental-care/geriatric-dentistry/" element={<Navigate to="/treatments?category=dental&sub=Geriatric%20Dentistry" replace />} />
      <Route path="/dental-care/prosthodontic-care" element={<Navigate to="/treatments?category=dental&sub=Prosthodontic%20Care%20%2F%20Tooth%20Replacement" replace />} />
      <Route path="/dental-care/prosthodontic-care/" element={<Navigate to="/treatments?category=dental&sub=Prosthodontic%20Care%20%2F%20Tooth%20Replacement" replace />} />
      <Route path="/dental-care/orthodontic-care" element={<Navigate to="/treatments?category=dental&sub=Orthodontic%20Care" replace />} />
      <Route path="/dental-care/orthodontic-care/" element={<Navigate to="/treatments?category=dental&sub=Orthodontic%20Care" replace />} />
      <Route path="/dental-care/cosmetic-dentistry" element={<Navigate to="/treatments?category=dental&sub=Cosmetic%20Dentistry" replace />} />
      <Route path="/dental-care/cosmetic-dentistry/" element={<Navigate to="/treatments?category=dental&sub=Cosmetic%20Dentistry" replace />} />
      <Route path="/dental-care/endodontic-care" element={<Navigate to="/treatments?category=dental&sub=Endodontic%20Care" replace />} />
      <Route path="/dental-care/endodontic-care/" element={<Navigate to="/treatments?category=dental&sub=Endodontic%20Care" replace />} />
      <Route path="/dental-care/implantology" element={<Navigate to="/treatments?category=dental&sub=Implantology" replace />} />
      <Route path="/dental-care/implantology/" element={<Navigate to="/treatments?category=dental&sub=Implantology" replace />} />
      <Route path="/dental-care/oral-pathology" element={<Navigate to="/treatments?category=dental&sub=Oral%20Pathology" replace />} />
      <Route path="/dental-care/oral-pathology/" element={<Navigate to="/treatments?category=dental&sub=Oral%20Pathology" replace />} />
      <Route path="/dental-care/periodontal-gum-care" element={<Navigate to="/treatments?category=dental&sub=Periodontal%20%2F%20Gum%20Care" replace />} />
      <Route path="/dental-care/periodontal-gum-care/" element={<Navigate to="/treatments?category=dental&sub=Periodontal%20%2F%20Gum%20Care" replace />} />
      <Route path="/dental-care/oral-maxillofacial" element={<Navigate to="/treatments?category=dental&sub=Oral%20%26%20Maxillofacial%20Care" replace />} />
      <Route path="/dental-care/oral-maxillofacial/" element={<Navigate to="/treatments?category=dental&sub=Oral%20%26%20Maxillofacial%20Care" replace />} />
      <Route path="/dental-care/oral-maxillofacial-care" element={<Navigate to="/treatments?category=dental&sub=Oral%20%26%20Maxillofacial%20Care" replace />} />
      <Route path="/dental-care/oral-maxillofacial-care/" element={<Navigate to="/treatments?category=dental&sub=Oral%20%26%20Maxillofacial%20Care" replace />} />
      <Route path="/dental-care/oral-medicine" element={<Navigate to="/treatments?category=dental&sub=Oral%20Medicine" replace />} />
      <Route path="/dental-care/oral-medicine/" element={<Navigate to="/treatments?category=dental&sub=Oral%20Medicine" replace />} />
      <Route path="/dental-care/radiology" element={<Navigate to="/treatments?category=dental&sub=Radiology" replace />} />
      <Route path="/dental-care/radiology/" element={<Navigate to="/treatments?category=dental&sub=Radiology" replace />} />
      <Route path="/dental-care/tmj-care" element={<Navigate to="/treatments?category=dental&sub=Temporomandibular%20Joint%20(TMJ)%20Care" replace />} />
      <Route path="/dental-care/tmj-care/" element={<Navigate to="/treatments?category=dental&sub=Temporomandibular%20Joint%20(TMJ)%20Care" replace />} />
      <Route path="/dental-care/community-dentistry" element={<Navigate to="/treatments?category=dental&sub=Community%20Dentistry" replace />} />
      <Route path="/dental-care/community-dentistry/" element={<Navigate to="/treatments?category=dental&sub=Community%20Dentistry" replace />} />

      {/* ─── DENTAL CARE HIERARCHICAL ROUTES ─── */}
      {/* Kids Dentistry / Pediatric Dental Care */}
      <Route path="/dental-care/kids-dentistry/pediatric-dental-care" element={<PediatricDentalCarePage />} />
      <Route path="/dental-care/kids-dentistry/pediatric-dental-care/" element={<PediatricDentalCarePage />} />
      <Route path="/dental-care/pedodontics/pediatric-dental-care" element={<PediatricDentalCarePage />} />
      <Route path="/dental-care/pedodontics/pediatric-dental-care/" element={<PediatricDentalCarePage />} />
      <Route path="/dental-care/pediatric-dental-care" element={<PediatricDentalCarePage />} />
      <Route path="/dental-care/pediatric-dental-care/" element={<PediatricDentalCarePage />} />
      <Route path="/treatments/pediatric-dental-care" element={<Navigate to="/dental-care/kids-dentistry/pediatric-dental-care" replace />} />
      <Route path="/treatments/pediatric-dentistry" element={<Navigate to="/dental-care/kids-dentistry/pediatric-dental-care" replace />} />
      <Route path="/treatments/kids-dentistry" element={<Navigate to="/dental-care/kids-dentistry/pediatric-dental-care" replace />} />
      <Route path="/dental-treatments/pediatric-dental-care" element={<Navigate to="/dental-care/kids-dentistry/pediatric-dental-care" replace />} />
      <Route path="/pediatric-dental-care" element={<Navigate to="/dental-care/kids-dentistry/pediatric-dental-care" replace />} />
      <Route path="/pediatric-dentistry" element={<Navigate to="/dental-care/kids-dentistry/pediatric-dental-care" replace />} />

      {/* Pedo Extractions */}
      <Route path="/dental-care/kids-dentistry/pedo-extractions" element={<PedoExtractionsPage />} />
      <Route path="/dental-care/kids-dentistry/pedo-extractions/" element={<PedoExtractionsPage />} />
      <Route path="/treatments/pedo-extractions" element={<Navigate to="/dental-care/kids-dentistry/pedo-extractions" replace />} />
      <Route path="/treatments/pedo-extractions/" element={<Navigate to="/dental-care/kids-dentistry/pedo-extractions" replace />} />
      <Route path="/dental-care/pedodontics/pedo-extractions" element={<PedoExtractionsPage />} />
      <Route path="/dental-care/pedodontics/pedo-extractions/" element={<PedoExtractionsPage />} />
      <Route path="/dental-care/pedo-extractions" element={<PedoExtractionsPage />} />
      <Route path="/dental-care/pedo-extractions/" element={<PedoExtractionsPage />} />
      <Route path="/pedo-extractions" element={<Navigate to="/dental-care/kids-dentistry/pedo-extractions" replace />} />

      {/* Pit & Fissure Sealants */}
      <Route path="/dental-care/kids-dentistry/pit-fissure-sealants" element={<PitFissureSealantsPage />} />
      <Route path="/dental-care/kids-dentistry/pit-fissure-sealants/" element={<PitFissureSealantsPage />} />
      <Route path="/treatments/pit-fissure-sealants" element={<Navigate to="/dental-care/kids-dentistry/pit-fissure-sealants" replace />} />
      <Route path="/treatments/pit-fissure-sealants/" element={<Navigate to="/dental-care/kids-dentistry/pit-fissure-sealants" replace />} />
      <Route path="/dental-care/pedodontics/pit-fissure-sealants" element={<PitFissureSealantsPage />} />
      <Route path="/dental-care/pedodontics/pit-fissure-sealants/" element={<PitFissureSealantsPage />} />
      <Route path="/dental-care/pit-fissure-sealants" element={<PitFissureSealantsPage />} />
      <Route path="/dental-care/pit-fissure-sealants/" element={<PitFissureSealantsPage />} />
      <Route path="/pit-fissure-sealants" element={<Navigate to="/dental-care/kids-dentistry/pit-fissure-sealants" replace />} />

      {/* Habit Breaking Appliances */}
      <Route path="/dental-care/kids-dentistry/habit-breaking-appliances" element={<HabitBreakingAppliancesPage />} />
      <Route path="/dental-care/kids-dentistry/habit-breaking-appliances/" element={<HabitBreakingAppliancesPage />} />
      <Route path="/treatments/habit-breaking-appliances" element={<Navigate to="/dental-care/kids-dentistry/habit-breaking-appliances" replace />} />
      <Route path="/treatments/habit-breaking-appliances/" element={<Navigate to="/dental-care/kids-dentistry/habit-breaking-appliances" replace />} />
      <Route path="/habit-breaking-appliances" element={<Navigate to="/dental-care/kids-dentistry/habit-breaking-appliances" replace />} />
      <Route path="/dental-care/pedodontics/habit-breaking-appliances" element={<Navigate to="/dental-care/kids-dentistry/habit-breaking-appliances" replace />} />

      {/* Dental Implants */}
      <Route path="/dental-care/prosthodontic-care/dental-implants" element={<DentalImplantsPage />} />
      <Route path="/dental-care/prosthodontic-care/dental-implants/" element={<DentalImplantsPage />} />
      <Route path="/dental-care/implantology/dental-implants" element={<Navigate to="/dental-care/prosthodontic-care/dental-implants" replace />} />
      <Route path="/dental-care/implantology/dental-implants/" element={<Navigate to="/dental-care/prosthodontic-care/dental-implants" replace />} />
      <Route path="/dental-implants" element={<Navigate to="/dental-care/prosthodontic-care/dental-implants" replace />} />
      <Route path="/dental-treatments/dental-implants-in-chennai" element={<Navigate to="/dental-care/prosthodontic-care/dental-implants" replace />} />
      <Route path="/treatments/dental-implants" element={<Navigate to="/dental-care/prosthodontic-care/dental-implants" replace />} />

      {/* Crowns & Bridges */}
      <Route path="/dental-care/prosthodontic-care/dental-crowns-bridges" element={<CrownsBridgesPage />} />
      <Route path="/dental-care/prosthodontic-care/dental-crowns-bridges/" element={<CrownsBridgesPage />} />
      <Route path="/dental-care/prosthodontic-care/crowns-bridges" element={<CrownsBridgesPage />} />
      <Route path="/treatments/dental-crowns-bridges" element={<Navigate to="/dental-care/prosthodontic-care/dental-crowns-bridges" replace />} />
      <Route path="/treatments/jacket-crowns" element={<Navigate to="/dental-care/prosthodontic-care/dental-crowns-bridges" replace />} />
      {/* Fixed Partial Dentures / Crowns & Bridges */}
      <Route path="/dental-care/prosthodontic-care/fixed-partial-dentures" element={<FixedPartialDenturesPage />} />
      <Route path="/dental-care/prosthodontic-care/fixed-partial-dentures/" element={<FixedPartialDenturesPage />} />
      <Route path="/treatments/fixed-partial-denture" element={<Navigate to="/dental-care/prosthodontic-care/fixed-partial-dentures" replace />} />
      <Route path="/treatments/fixed-partial-dentures" element={<Navigate to="/dental-care/prosthodontic-care/fixed-partial-dentures" replace />} />
      <Route path="/treatments/fixed-partial-dentures-crowns-bridges" element={<Navigate to="/dental-care/prosthodontic-care/fixed-partial-dentures" replace />} />
      <Route path="/fixed-partial-dentures" element={<Navigate to="/dental-care/prosthodontic-care/fixed-partial-dentures" replace />} />
      <Route path="/dental-crowns-bridges" element={<Navigate to="/dental-care/prosthodontic-care/dental-crowns-bridges" replace />} />
      <Route path="/best-crowns-and-bridges-treatment" element={<Navigate to="/dental-care/prosthodontic-care/dental-crowns-bridges" replace />} />
      <Route path="/dental-treatments/best-crowns-and-bridges-treatment" element={<Navigate to="/dental-care/prosthodontic-care/dental-crowns-bridges" replace />} />

      {/* Removable Partial Dentures */}
      <Route path="/dental-care/prosthodontic-care/removable-partial-dentures" element={<RemovablePartialDenturesPage />} />
      <Route path="/dental-care/prosthodontic-care/removable-partial-dentures/" element={<RemovablePartialDenturesPage />} />
      <Route path="/treatments/removable-partial-dentures" element={<Navigate to="/dental-care/prosthodontic-care/removable-partial-dentures" replace />} />
      <Route path="/treatments/dentures" element={<Navigate to="/dental-care/geriatric-dentistry/dentures" replace />} />
      <Route path="/dental-treatments/removable-partial-dentures" element={<Navigate to="/dental-care/prosthodontic-care/removable-partial-dentures" replace />} />
      <Route path="/dental-treatments/removable-partial-dentures/" element={<Navigate to="/dental-care/prosthodontic-care/removable-partial-dentures" replace />} />
      <Route path="/removable-partial-dentures" element={<Navigate to="/dental-care/prosthodontic-care/removable-partial-dentures" replace />} />
      <Route path="/complete-dentures" element={<Navigate to="/treatments/complete-dentures" replace />} />
      <Route path="/flexible-dentures" element={<Navigate to="/treatments/flexible-dentures" replace />} />
      <Route path="/dental-care/prosthodontic-care/complete-dentures" element={<Navigate to="/treatments/complete-dentures" replace />} />
      <Route path="/dental-care/prosthodontic-care/flexible-dentures" element={<Navigate to="/treatments/flexible-dentures" replace />} />

      {/* Single-Visit Root Canal Treatment */}
      <Route path="/dental-care/endodontic-care/single-visit-root-canal-treatment" element={<RootCanalTreatmentPage />} />
      <Route path="/dental-care/endodontic-care/single-visit-root-canal-treatment/" element={<RootCanalTreatmentPage />} />
      <Route path="/dental-care/endodontic-care/root-canal-treatment" element={<Navigate to="/dental-care/endodontic-care/single-visit-root-canal-treatment" replace />} />
      <Route path="/dental-care/endodontic-care/root-canal-treatment/" element={<Navigate to="/dental-care/endodontic-care/single-visit-root-canal-treatment" replace />} />
      <Route path="/dental-care/endodontic-care/root-canal-treatment-in-tamilnadu" element={<Navigate to="/dental-care/endodontic-care/single-visit-root-canal-treatment" replace />} />
      <Route path="/dental-treatments/root-canal-treatment-in-tamilnadu" element={<Navigate to="/dental-care/endodontic-care/single-visit-root-canal-treatment" replace />} />
      <Route path="/dental-treatments/single-visit-root-canal-treatment" element={<Navigate to="/dental-care/endodontic-care/single-visit-root-canal-treatment" replace />} />
      <Route path="/treatments/single-visit-root-canal-treatment" element={<Navigate to="/dental-care/endodontic-care/single-visit-root-canal-treatment" replace />} />
      <Route path="/treatments/single-visit-root-canal" element={<Navigate to="/dental-care/endodontic-care/single-visit-root-canal-treatment" replace />} />
      <Route path="/treatments/root-canal" element={<Navigate to="/dental-care/endodontic-care/single-visit-root-canal-treatment" replace />} />
      <Route path="/treatments/root-canal-treatment" element={<Navigate to="/dental-care/endodontic-care/single-visit-root-canal-treatment" replace />} />
      <Route path="/root-canal-treatment-in-tamilnadu" element={<Navigate to="/dental-care/endodontic-care/single-visit-root-canal-treatment" replace />} />

      {/* Endodontic Care Specialized Routes */}
      <Route path="/dental-care/endodontic-care/surgical-extrusion" element={<SurgicalExtrusionPage />} />
      <Route path="/dental-care/endodontic-care/surgical-extrusion/" element={<SurgicalExtrusionPage />} />
      <Route path="/treatments/surgical-extrusion" element={<SurgicalExtrusionPage />} />
      <Route path="/treatments/surgical-extrusion/" element={<SurgicalExtrusionPage />} />

      <Route path="/dental-care/endodontic-care/apexification" element={<ApexificationPage />} />
      <Route path="/dental-care/endodontic-care/apexification/" element={<ApexificationPage />} />
      <Route path="/treatments/apexification" element={<ApexificationPage />} />
      <Route path="/treatments/apexification/" element={<ApexificationPage />} />

      <Route path="/dental-care/endodontic-care/multiple-visit-root-canal-treatment" element={<MultipleVisitRootCanalPage />} />
      <Route path="/dental-care/endodontic-care/multiple-visit-root-canal-treatment/" element={<MultipleVisitRootCanalPage />} />
      <Route path="/treatments/multiple-visit-root-canal-treatment" element={<MultipleVisitRootCanalPage />} />
      <Route path="/treatments/multiple-visit-root-canal-treatment/" element={<MultipleVisitRootCanalPage />} />
      <Route path="/treatments/multiple-visit-root-canal" element={<Navigate to="/treatments/multiple-visit-root-canal-treatment" replace />} />

      {/* Metal Braces */}
      <Route path="/dental-care/orthodontic-care/metal-braces" element={<MetalBracesPage />} />
      <Route path="/dental-care/orthodontic-care/metal-braces/" element={<MetalBracesPage />} />
      <Route path="/treatments/metal-braces" element={<Navigate to="/dental-care/orthodontic-care/metal-braces" replace />} />
      <Route path="/dental-treatments/best-metal-orthodontic-braces" element={<Navigate to="/dental-care/orthodontic-care/metal-braces" replace />} />
      <Route path="/dental-treatments/best-metal-orthodontic-braces/" element={<Navigate to="/dental-care/orthodontic-care/metal-braces" replace />} />
      <Route path="/dental-treatments/metal-braces" element={<Navigate to="/dental-care/orthodontic-care/metal-braces" replace />} />
      <Route path="/metal-braces" element={<Navigate to="/dental-care/orthodontic-care/metal-braces" replace />} />

      {/* Jerushaligne Clear Aligners */}
      <Route path="/dental-care/orthodontic-care/clear-aligners-jerushaligne" element={<JerushalignePage />} />
      <Route path="/dental-care/orthodontic-care/clear-aligners-jerushaligne/" element={<JerushalignePage />} />
      <Route path="/dental-care/orthodontic-care/top-quality-invisible-clear-aligners-jerushaligne" element={<JerushalignePage />} />
      <Route path="/treatments/clear-aligners" element={<Navigate to="/dental-care/orthodontic-care/clear-aligners-jerushaligne" replace />} />
      <Route path="/dental-treatments/top-quality-invisible-clear-aligners-jerushaligne" element={<Navigate to="/dental-care/orthodontic-care/clear-aligners-jerushaligne" replace />} />
      <Route path="/dental-treatments/top-quality-invisible-clear-aligners-jerushaligne/" element={<Navigate to="/dental-care/orthodontic-care/clear-aligners-jerushaligne" replace />} />
      <Route path="/treatments/top-quality-invisible-clear-aligners-jerushaligne" element={<Navigate to="/dental-care/orthodontic-care/clear-aligners-jerushaligne" replace />} />
      <Route path="/top-quality-invisible-clear-aligners-jerushaligne" element={<Navigate to="/dental-care/orthodontic-care/clear-aligners-jerushaligne" replace />} />
      <Route path="/top-quality-invisible-clear-aligners-jerushaligne/" element={<Navigate to="/dental-care/orthodontic-care/clear-aligners-jerushaligne" replace />} />
      <Route path="/jerushaligne-clear-aligners" element={<Navigate to="/dental-care/orthodontic-care/clear-aligners-jerushaligne" replace />} />
      <Route path="/jerushaligne" element={<Navigate to="/dental-care/orthodontic-care/clear-aligners-jerushaligne" replace />} />
      <Route path="/clear-aligners" element={<Navigate to="/dental-care/orthodontic-care/clear-aligners-jerushaligne" replace />} />
      <Route path="/treatments/invisalign-clear-aligners" element={<Navigate to="/dental-care/orthodontic-care/clear-aligners-jerushaligne" replace />} />
      <Route path="/invisalign-clear-aligners" element={<Navigate to="/dental-care/orthodontic-care/clear-aligners-jerushaligne" replace />} />

      {/* Ceramic Braces */}
      <Route path="/dental-care/orthodontic-care/ceramic-braces" element={<CeramicBracesPage />} />
      <Route path="/dental-care/orthodontic-care/ceramic-braces/" element={<CeramicBracesPage />} />
      <Route path="/treatments/ceramic-braces" element={<CeramicBracesPage />} />
      <Route path="/treatments/ceramic-braces/" element={<CeramicBracesPage />} />
      <Route path="/dental-care/ceramic-braces" element={<CeramicBracesPage />} />
      <Route path="/dental-care/ceramic-braces/" element={<CeramicBracesPage />} />
      <Route path="/dental-treatments/ceramic-braces" element={<Navigate to="/dental-care/orthodontic-care/ceramic-braces" replace />} />
      <Route path="/dental-treatments/ceramic-braces-in-tamilnadu" element={<Navigate to="/dental-care/orthodontic-care/ceramic-braces" replace />} />
      <Route path="/dental-treatments/ceramic-braces-in-tamilnadu/" element={<Navigate to="/dental-care/orthodontic-care/ceramic-braces" replace />} />
      <Route path="/ceramic-braces" element={<Navigate to="/dental-care/orthodontic-care/ceramic-braces" replace />} />

      {/* Lingual Braces */}
      <Route path="/dental-care/orthodontic-care/lingual-braces" element={<LingualBracesPage />} />
      <Route path="/dental-care/orthodontic-care/lingual-braces/" element={<LingualBracesPage />} />
      <Route path="/orthodontic-care/lingual-braces" element={<LingualBracesPage />} />
      <Route path="/orthodontic-care/lingual-braces/" element={<LingualBracesPage />} />
      <Route path="/treatments/lingual-braces" element={<Navigate to="/dental-care/orthodontic-care/lingual-braces" replace />} />
      <Route path="/treatments/lingual-braces/" element={<Navigate to="/dental-care/orthodontic-care/lingual-braces" replace />} />
      <Route path="/dental-care/lingual-braces" element={<LingualBracesPage />} />
      <Route path="/dental-care/lingual-braces/" element={<LingualBracesPage />} />
      <Route path="/dental-treatments/lingual-braces" element={<Navigate to="/dental-care/orthodontic-care/lingual-braces" replace />} />
      <Route path="/lingual-braces" element={<Navigate to="/dental-care/orthodontic-care/lingual-braces" replace />} />

      {/* Self-Ligating Braces */}
      <Route path="/dental-care/orthodontic-care/self-ligating-braces" element={<SelfLigatingBracesPage />} />
      <Route path="/dental-care/orthodontic-care/self-ligating-braces/" element={<SelfLigatingBracesPage />} />
      <Route path="/orthodontic-care/self-ligating-braces" element={<SelfLigatingBracesPage />} />
      <Route path="/orthodontic-care/self-ligating-braces/" element={<SelfLigatingBracesPage />} />
      <Route path="/treatments/self-ligating-braces" element={<Navigate to="/dental-care/orthodontic-care/self-ligating-braces" replace />} />
      <Route path="/treatments/self-ligating-braces/" element={<Navigate to="/dental-care/orthodontic-care/self-ligating-braces" replace />} />
      <Route path="/dental-care/self-ligating-braces" element={<SelfLigatingBracesPage />} />
      <Route path="/dental-care/self-ligating-braces/" element={<SelfLigatingBracesPage />} />
      <Route path="/dental-treatments/self-ligating-braces" element={<Navigate to="/dental-care/orthodontic-care/self-ligating-braces" replace />} />
      <Route path="/self-ligating-braces" element={<Navigate to="/dental-care/orthodontic-care/self-ligating-braces" replace />} />

      {/* Oral Pathology Screening */}
      <Route path="/dental-care/oral-pathology/oral-pathology-screening" element={<OralPathologyPage />} />
      <Route path="/dental-care/oral-pathology/oral-pathology-screening/" element={<OralPathologyPage />} />
      <Route path="/dental-treatments/oral-pathology-screening" element={<Navigate to="/dental-care/oral-pathology/oral-pathology-screening" replace />} />

      {/* Tooth Jewellery (Cosmetic Dentistry) */}
      <Route path="/dental-care/cosmetic-dentistry/tooth-jewellery" element={<ToothJewelleryPage />} />
      <Route path="/dental-care/cosmetic-dentistry/tooth-jewellery/" element={<ToothJewelleryPage />} />
      <Route path="/treatments/tooth-jewellery" element={<ToothJewelleryPage />} />
      <Route path="/treatments/tooth-jewellery/" element={<ToothJewelleryPage />} />
      <Route path="/dental-care/tooth-jewellery" element={<ToothJewelleryPage />} />
      <Route path="/dental-care/tooth-jewellery/" element={<ToothJewelleryPage />} />
      <Route path="/dental-treatments/tooth-jewellery" element={<Navigate to="/dental-care/cosmetic-dentistry/tooth-jewellery" replace />} />
      <Route path="/tooth-jewellery" element={<Navigate to="/dental-care/cosmetic-dentistry/tooth-jewellery" replace />} />

      {/* Smile Designing (Cosmetic Dentistry) */}
      <Route path="/dental-care/cosmetic-dentistry/smile-designing" element={<SmileDesigningPage />} />
      <Route path="/dental-care/cosmetic-dentistry/smile-designing/" element={<SmileDesigningPage />} />
      <Route path="/treatments/smile-designing" element={<Navigate to="/dental-care/cosmetic-dentistry/smile-designing" replace />} />
      <Route path="/treatments/smile-designing/" element={<Navigate to="/dental-care/cosmetic-dentistry/smile-designing" replace />} />
      <Route path="/dental-care/smile-designing" element={<SmileDesigningPage />} />
      <Route path="/dental-care/smile-designing/" element={<SmileDesigningPage />} />
      <Route path="/cosmetic-dentistry/smile-designing" element={<SmileDesigningPage />} />
      <Route path="/cosmetic-dentistry/smile-designing/" element={<SmileDesigningPage />} />
      <Route path="/dental-treatments/smile-designing" element={<Navigate to="/dental-care/cosmetic-dentistry/smile-designing" replace />} />
      <Route path="/smile-designing" element={<Navigate to="/dental-care/cosmetic-dentistry/smile-designing" replace />} />
      <Route path="/smile-design" element={<Navigate to="/dental-care/cosmetic-dentistry/smile-designing" replace />} />

      {/* Veneers & Laminates (Cosmetic Dentistry) */}
      <Route path="/dental-care/cosmetic-dentistry/veneers-and-laminates" element={<VeneersLaminatesPage />} />
      <Route path="/dental-care/cosmetic-dentistry/veneers-and-laminates/" element={<VeneersLaminatesPage />} />
      <Route path="/dental-care/cosmetic-dentistry/veneers-laminates" element={<VeneersLaminatesPage />} />
      <Route path="/dental-care/cosmetic-dentistry/veneers-laminates/" element={<VeneersLaminatesPage />} />
      <Route path="/treatments/veneers-and-laminates" element={<VeneersLaminatesPage />} />
      <Route path="/treatments/veneers-and-laminates/" element={<VeneersLaminatesPage />} />
      <Route path="/treatments/veneers-laminates" element={<VeneersLaminatesPage />} />
      <Route path="/treatments/veneers-laminates/" element={<VeneersLaminatesPage />} />
      <Route path="/treatments/dental-veneers" element={<Navigate to="/dental-care/cosmetic-dentistry/veneers-and-laminates" replace />} />
      <Route path="/treatments/dental-veneers/" element={<Navigate to="/dental-care/cosmetic-dentistry/veneers-and-laminates" replace />} />
      <Route path="/dental-care/dental-veneers" element={<VeneersLaminatesPage />} />
      <Route path="/dental-care/veneers-laminates" element={<VeneersLaminatesPage />} />
      <Route path="/dental-treatments/veneers-and-laminates" element={<Navigate to="/dental-care/cosmetic-dentistry/veneers-and-laminates" replace />} />
      <Route path="/dental-treatments/dental-veneers" element={<Navigate to="/dental-care/cosmetic-dentistry/veneers-and-laminates" replace />} />
      <Route path="/veneers-and-laminates" element={<Navigate to="/dental-care/cosmetic-dentistry/veneers-and-laminates" replace />} />
      <Route path="/veneers-laminates" element={<Navigate to="/dental-care/cosmetic-dentistry/veneers-and-laminates" replace />} />
      <Route path="/dental-veneers" element={<Navigate to="/dental-care/cosmetic-dentistry/veneers-and-laminates" replace />} />

      {/* Post & Core: Metal Post (Prosthodontics & Endodontic Care) */}
      <Route path="/dental-care/prosthodontic-care/metal-post-core" element={<MetalPostCorePage />} />
      <Route path="/dental-care/prosthodontic-care/metal-post-core/" element={<MetalPostCorePage />} />
      <Route path="/dental-care/prosthodontic-care/post-core-metal-post" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
      <Route path="/dental-care/prosthodontic-care/post-core-metal-post/" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
      <Route path="/dental-care/endodontic-care/post-and-core" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
      <Route path="/dental-care/endodontic-care/post-and-core/" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
      <Route path="/dental-care/post-core-metal-post" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
      <Route path="/dental-care/post-and-core" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
      <Route path="/treatments/post-and-core" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
      <Route path="/treatments/post-and-core/" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
      <Route path="/treatments/post-core" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
      <Route path="/treatments/metal-post-core" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
      <Route path="/treatments/metal-post" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
      <Route path="/dental-treatments/post-and-core" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
      <Route path="/post-and-core" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
      <Route path="/metal-post-core" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
      <Route path="/post-core-metal-post" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />

      {/* Post & Core: Fibre Post (Prosthodontics) */}
      <Route path="/dental-care/prosthodontic-care/fibre-post-core" element={<FibrePostCorePage />} />
      <Route path="/dental-care/prosthodontic-care/fibre-post-core/" element={<FibrePostCorePage />} />
      <Route path="/dental-care/prosthodontic-care/post-core-fibre-post" element={<FibrePostCorePage />} />
      <Route path="/dental-care/prosthodontic-care/post-core-fibre-post/" element={<FibrePostCorePage />} />
      <Route path="/dental-care/prosthodontic-care/fiber-post-core" element={<FibrePostCorePage />} />
      <Route path="/dental-care/prosthodontic-care/fiber-post-core/" element={<FibrePostCorePage />} />
      <Route path="/dental-care/fibre-post-core" element={<FibrePostCorePage />} />
      <Route path="/dental-care/fibre-post" element={<FibrePostCorePage />} />
      <Route path="/treatments/fibre-post" element={<FibrePostCorePage />} />
      <Route path="/treatments/fibre-post/" element={<FibrePostCorePage />} />
      <Route path="/treatments/fibre-post-core" element={<FibrePostCorePage />} />
      <Route path="/treatments/fibre-post-core/" element={<FibrePostCorePage />} />
      <Route path="/treatments/fiber-post" element={<FibrePostCorePage />} />
      <Route path="/treatments/fiber-post-core" element={<FibrePostCorePage />} />
      <Route path="/fibre-post-core" element={<Navigate to="/dental-care/prosthodontic-care/fibre-post-core" replace />} />
      <Route path="/fiber-post-core" element={<Navigate to="/dental-care/prosthodontic-care/fibre-post-core" replace />} />
      <Route path="/fibre-post" element={<Navigate to="/dental-care/prosthodontic-care/fibre-post-core" replace />} />

      {/* Geriatric Dental Care */}
      <Route path="/dental-care/geriatric-dentistry/geriatric-dental-care" element={<GeriatricDentalCarePage />} />
      <Route path="/dental-care/geriatric-dentistry/geriatric-dental-care/" element={<GeriatricDentalCarePage />} />
      <Route path="/treatments/geriatric-dental-care" element={<Navigate to="/dental-care/geriatric-dentistry/geriatric-dental-care" replace />} />
      <Route path="/geriatric-dentistry/geriatric-dental-care" element={<Navigate to="/dental-care/geriatric-dentistry/geriatric-dental-care" replace />} />

      {/* Geriatric Dentistry - Dentures */}
      <Route path="/dental-care/geriatric-dentistry/dentures" element={<DenturesPage />} />
      <Route path="/dental-care/geriatric-dentistry/dentures/" element={<DenturesPage />} />
      <Route path="/geriatric-dentistry/dentures" element={<Navigate to="/dental-care/geriatric-dentistry/dentures" replace />} />

      {/* Community Dentistry - Oral Cancer Screening */}
      <Route path="/dental-care/community-dentistry/oral-cancer-screening" element={<OralCancerScreeningPage />} />
      <Route path="/dental-care/community-dentistry/oral-cancer-screening/" element={<OralCancerScreeningPage />} />
      <Route path="/dental-care/oral-cancer-screening" element={<OralCancerScreeningPage />} />
      <Route path="/dental-care/oral-cancer-screening/" element={<OralCancerScreeningPage />} />
      <Route path="/treatments/oral-cancer-screening" element={<Navigate to="/dental-care/community-dentistry/oral-cancer-screening" replace />} />
      <Route path="/treatments/oral-cancer-screening/" element={<Navigate to="/dental-care/community-dentistry/oral-cancer-screening" replace />} />
      <Route path="/community-dentistry/oral-cancer-screening" element={<Navigate to="/dental-care/community-dentistry/oral-cancer-screening" replace />} />
      <Route path="/oral-cancer-screening" element={<Navigate to="/dental-care/community-dentistry/oral-cancer-screening" replace />} />

      {/* Periodontal / Gum Care - Scaling & Curettage */}
      <Route path="/dental-care/periodontal-gum-care/scaling-and-curettage" element={<ScalingCurettagePage />} />
      <Route path="/dental-care/periodontal-gum-care/scaling-and-curettage/" element={<ScalingCurettagePage />} />
      <Route path="/dental-care/periodontal-gum-care/scaling-curettage" element={<ScalingCurettagePage />} />
      <Route path="/dental-care/periodontal-gum-care/scaling-curettage/" element={<ScalingCurettagePage />} />
      <Route path="/dental-care/scaling-and-curettage" element={<ScalingCurettagePage />} />
      <Route path="/dental-care/scaling-curettage" element={<ScalingCurettagePage />} />
      <Route path="/treatments/scaling-and-curettage" element={<Navigate to="/dental-care/periodontal-gum-care/scaling-and-curettage" replace />} />
      <Route path="/treatments/scaling-and-curettage/" element={<Navigate to="/dental-care/periodontal-gum-care/scaling-and-curettage" replace />} />
      <Route path="/treatments/scaling-curettage" element={<Navigate to="/dental-care/periodontal-gum-care/scaling-and-curettage" replace />} />
      <Route path="/treatments/scaling-curettage/" element={<Navigate to="/dental-care/periodontal-gum-care/scaling-and-curettage" replace />} />
      <Route path="/periodontal-gum-care/scaling-and-curettage" element={<Navigate to="/dental-care/periodontal-gum-care/scaling-and-curettage" replace />} />
      <Route path="/scaling-and-curettage" element={<Navigate to="/dental-care/periodontal-gum-care/scaling-and-curettage" replace />} />
      <Route path="/scaling-curettage" element={<Navigate to="/dental-care/periodontal-gum-care/scaling-and-curettage" replace />} />

      {/* Periodontal / Gum Care - Flap Surgery */}
      <Route path="/dental-care/periodontal-gum-care/flap-surgery" element={<FlapSurgeryPage />} />
      <Route path="/dental-care/periodontal-gum-care/flap-surgery/" element={<FlapSurgeryPage />} />
      <Route path="/dental-care/periodontal-gum-care/periodontal-flap-surgery" element={<FlapSurgeryPage />} />
      <Route path="/dental-care/flap-surgery" element={<FlapSurgeryPage />} />
      <Route path="/dental-care/gum-surgery" element={<FlapSurgeryPage />} />
      <Route path="/treatments/flap-surgery" element={<Navigate to="/dental-care/periodontal-gum-care/flap-surgery" replace />} />
      <Route path="/treatments/flap-surgery/" element={<Navigate to="/dental-care/periodontal-gum-care/flap-surgery" replace />} />
      <Route path="/treatments/gum-surgery" element={<Navigate to="/dental-care/periodontal-gum-care/flap-surgery" replace />} />
      <Route path="/treatments/gum-surgery/" element={<Navigate to="/dental-care/periodontal-gum-care/flap-surgery" replace />} />
      <Route path="/treatments/periodontal-flap-surgery" element={<Navigate to="/dental-care/periodontal-gum-care/flap-surgery" replace />} />
      <Route path="/periodontal-gum-care/flap-surgery" element={<Navigate to="/dental-care/periodontal-gum-care/flap-surgery" replace />} />
      <Route path="/flap-surgery" element={<Navigate to="/dental-care/periodontal-gum-care/flap-surgery" replace />} />
      <Route path="/gum-surgery" element={<Navigate to="/dental-care/periodontal-gum-care/flap-surgery" replace />} />

      {/* Periodontal / Gum Care - Bone & Tissue Grafting */}
      <Route path="/dental-care/periodontal-gum-care/bone-tissue-grafting" element={<BoneGraftingPage />} />
      <Route path="/dental-care/periodontal-gum-care/bone-tissue-grafting/" element={<BoneGraftingPage />} />
      <Route path="/dental-care/periodontal-gum-care/bone-grafting" element={<BoneGraftingPage />} />
      <Route path="/dental-care/periodontal-gum-care/bone-grafting/" element={<BoneGraftingPage />} />
      <Route path="/dental-care/periodontal-gum-care/gum-grafting" element={<Navigate to="/dental-care/periodontal-gum-care/bone-tissue-grafting" replace />} />
      <Route path="/treatments/bone-tissue-grafting" element={<Navigate to="/dental-care/periodontal-gum-care/bone-tissue-grafting" replace />} />
      <Route path="/treatments/bone-grafting" element={<Navigate to="/dental-care/periodontal-gum-care/bone-tissue-grafting" replace />} />
      <Route path="/treatments/gum-grafting" element={<Navigate to="/dental-care/periodontal-gum-care/bone-tissue-grafting" replace />} />
      <Route path="/treatments/gum-graft-surgery" element={<Navigate to="/dental-care/periodontal-gum-care/bone-tissue-grafting" replace />} />

      {/* Periodontal / Gum Care - Crown Lengthening */}
      <Route path="/dental-care/periodontal-gum-care/crown-lengthening" element={<CrownLengtheningPage />} />
      <Route path="/dental-care/periodontal-gum-care/crown-lengthening/" element={<CrownLengtheningPage />} />
      <Route path="/treatments/crown-lengthening" element={<Navigate to="/dental-care/periodontal-gum-care/crown-lengthening" replace />} />
      <Route path="/treatments/crown-lengthening/" element={<Navigate to="/dental-care/periodontal-gum-care/crown-lengthening" replace />} />

      {/* Oral & Maxillofacial Care */}
      <Route path="/dental-care/oral-maxillofacial/wisdom-tooth-removal" element={<Navigate to="/dental-care/oral-maxillofacial-care/wisdom-tooth-removal" replace />} />
      <Route path="/dental-care/oral-maxillofacial-care/wisdom-tooth-removal" element={<WisdomToothRemovalPage />} />
      <Route path="/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/" element={<WisdomToothRemovalPage />} />
      <Route path="/treatments/wisdom-tooth-removal" element={<Navigate to="/dental-care/oral-maxillofacial-care/wisdom-tooth-removal" replace />} />
      <Route path="/treatments/wisdom-tooth" element={<Navigate to="/dental-care/oral-maxillofacial-care/wisdom-tooth-removal" replace />} />

      <Route path="/dental-care/oral-maxillofacial-care/corrective-jaw-surgery" element={<TreatmentDetailPage />} />
      <Route path="/dental-care/oral-maxillofacial-care/corrective-jaw-surgery/" element={<TreatmentDetailPage />} />
      <Route path="/dental-care/oral-maxillofacial-care/jaw-surgery" element={<Navigate to="/dental-care/oral-maxillofacial-care/corrective-jaw-surgery" replace />} />
      <Route path="/dental-care/oral-maxillofacial/jaw-surgery" element={<Navigate to="/dental-care/oral-maxillofacial-care/corrective-jaw-surgery" replace />} />
      <Route path="/treatments/corrective-jaw-surgery" element={<Navigate to="/dental-care/oral-maxillofacial-care/corrective-jaw-surgery" replace />} />
      <Route path="/treatments/jaw-surgery" element={<Navigate to="/dental-care/oral-maxillofacial-care/corrective-jaw-surgery" replace />} />

      <Route path="/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery" element={<CleftLipPalateSurgeryPage />} />
      <Route path="/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery/" element={<CleftLipPalateSurgeryPage />} />
      <Route path="/dental-care/oral-maxillofacial-care/cleft-lip-palate" element={<Navigate to="/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery" replace />} />
      <Route path="/dental-care/oral-maxillofacial/cleft-lip-palate" element={<Navigate to="/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery" replace />} />
      <Route path="/treatments/cleft-lip-palate-surgery" element={<Navigate to="/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery" replace />} />
      <Route path="/treatments/cleft-lip-palate" element={<Navigate to="/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery" replace />} />

      <Route path="/dental-care/oral-maxillofacial-care/cyst-tumour-surgery" element={<CystTumourSurgeryPage />} />
      <Route path="/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/" element={<CystTumourSurgeryPage />} />
      <Route path="/dental-care/oral-maxillofacial/cyst-tumour-surgery" element={<Navigate to="/dental-care/oral-maxillofacial-care/cyst-tumour-surgery" replace />} />
      <Route path="/dental-care/oral-maxillofacial-care/cyst-tumor-surgery" element={<Navigate to="/dental-care/oral-maxillofacial-care/cyst-tumour-surgery" replace />} />
      <Route path="/treatments/cyst-tumour-surgery" element={<Navigate to="/dental-care/oral-maxillofacial-care/cyst-tumour-surgery" replace />} />
      <Route path="/treatments/cyst-tumor-surgery" element={<Navigate to="/dental-care/oral-maxillofacial-care/cyst-tumour-surgery" replace />} />
      <Route path="/oral-maxillofacial-care/cyst-tumour-surgery" element={<Navigate to="/dental-care/oral-maxillofacial-care/cyst-tumour-surgery" replace />} />

      {/* Oral Medicine */}
      <Route path="/dental-care/oral-medicine/oral-disease-management" element={<OralDiseaseManagementPage />} />
      <Route path="/dental-care/oral-medicine/oral-disease-management/" element={<OralDiseaseManagementPage />} />
      <Route path="/treatments/oral-disease-management" element={<Navigate to="/dental-care/oral-medicine/oral-disease-management" replace />} />
      <Route path="/oral-medicine/oral-disease-management" element={<Navigate to="/dental-care/oral-medicine/oral-disease-management" replace />} />

      {/* Precancerous Lesions */}
      <Route path="/dental-care/oral-medicine/precancerous-lesion-management" element={<PrecancerousOralLesionsPage />} />
      <Route path="/dental-care/oral-medicine/precancerous-lesion-management/" element={<PrecancerousOralLesionsPage />} />
      <Route path="/dental-care/oral-medicine/management-of-precancerous-oral-lesions" element={<PrecancerousOralLesionsPage />} />
      <Route path="/dental-care/oral-medicine/management-of-precancerous-oral-lesions/" element={<PrecancerousOralLesionsPage />} />
      <Route path="/dental-care/oral-medicine/management-of-precancerous-oral-lesions-conditions" element={<PrecancerousOralLesionsPage />} />
      <Route path="/dental-care/oral-medicine/management-of-precancerous-oral-lesions-conditions/" element={<PrecancerousOralLesionsPage />} />
      <Route path="/treatments/precancerous-lesion-management" element={<Navigate to="/dental-care/oral-medicine/precancerous-lesion-management" replace />} />
      <Route path="/treatments/management-of-precancerous-oral-lesions" element={<Navigate to="/dental-care/oral-medicine/precancerous-lesion-management" replace />} />
      <Route path="/treatments/management-of-precancerous-oral-lesions-conditions" element={<Navigate to="/dental-care/oral-medicine/precancerous-lesion-management" replace />} />
      <Route path="/treatments/management-of-precancerous-cervical-lesions-conditions" element={<Navigate to="/dental-care/oral-medicine/precancerous-lesion-management" replace />} />
      <Route path="/dental-care/oral-medicine/management-of-precancerous-cervical-lesions-conditions" element={<Navigate to="/dental-care/oral-medicine/precancerous-lesion-management" replace />} />

      {/* Dental Radiology */}
      <Route path="/dental-care/radiology/cbct-3d" element={<TreatmentDetailPage />} />
      <Route path="/dental-care/radiology/cbct-3d/" element={<TreatmentDetailPage />} />
      <Route path="/treatments/cbct-3d" element={<Navigate to="/dental-care/radiology/cbct-3d" replace />} />

      <Route path="/dental-care/radiology/opg" element={<TreatmentDetailPage />} />
      <Route path="/dental-care/radiology/opg/" element={<TreatmentDetailPage />} />
      <Route path="/treatments/opg" element={<Navigate to="/dental-care/radiology/opg" replace />} />

      <Route path="/dental-care/radiology/cephalo-frontal-view" element={<TreatmentDetailPage />} />
      <Route path="/dental-care/radiology/cephalo-frontal-view/" element={<TreatmentDetailPage />} />
      <Route path="/treatments/cephalo-frontal-view" element={<Navigate to="/dental-care/radiology/cephalo-frontal-view" replace />} />
      <Route path="/treatments/water-s-view" element={<Navigate to="/dental-care/radiology/water-s-view" replace />} />

      {/* TMJ Care */}
      <Route path="/dental-care/tmj-care/tmj-diagnosis-treatment" element={<TmjDiagnosisTreatmentPage />} />
      <Route path="/dental-care/tmj-care/tmj-diagnosis-treatment/" element={<TmjDiagnosisTreatmentPage />} />
      <Route path="/treatments/tmj-diagnosis-treatment" element={<Navigate to="/dental-care/tmj-care/tmj-diagnosis-treatment" replace />} />

      <Route path="/dental-care/tmj-care/tmj-appliances" element={<TmjAppliancesPage />} />
      <Route path="/dental-care/tmj-care/tmj-appliances/" element={<TmjAppliancesPage />} />
      <Route path="/dental-care/tmj-appliances" element={<TmjAppliancesPage />} />
      <Route path="/treatments/tmj-appliances" element={<Navigate to="/dental-care/tmj-care/tmj-appliances" replace />} />
      <Route path="/treatments/tmj-appliances/" element={<Navigate to="/dental-care/tmj-care/tmj-appliances" replace />} />
      <Route path="/treatments/tmj-splints" element={<Navigate to="/dental-care/tmj-care/tmj-appliances" replace />} />
      <Route path="/tmj-appliances" element={<Navigate to="/dental-care/tmj-care/tmj-appliances" replace />} />

      <Route path="/dental-care/tmj-care/soft-splints" element={<SoftSplintsPage />} />
      <Route path="/dental-care/tmj-care/soft-splints/" element={<SoftSplintsPage />} />
      <Route path="/dental-care/soft-splints" element={<SoftSplintsPage />} />
      <Route path="/treatments/soft-splints" element={<Navigate to="/dental-care/tmj-care/soft-splints" replace />} />
      <Route path="/soft-splints" element={<Navigate to="/dental-care/tmj-care/soft-splints" replace />} />

      <Route path="/dental-care/tmj-care/hard-splints" element={<HardSplintsPage />} />
      <Route path="/dental-care/tmj-care/hard-splints/" element={<HardSplintsPage />} />
      <Route path="/dental-care/hard-splints" element={<HardSplintsPage />} />
      <Route path="/treatments/hard-splints" element={<Navigate to="/dental-care/tmj-care/hard-splints" replace />} />
      <Route path="/hard-splints" element={<Navigate to="/dental-care/tmj-care/hard-splints" replace />} />

      <Route path="/dental-care/tmj-care/night-guards" element={<NightGuardsPage />} />
      <Route path="/dental-care/tmj-care/night-guards/" element={<NightGuardsPage />} />
      <Route path="/treatments/night-guards" element={<Navigate to="/dental-care/tmj-care/night-guards" replace />} />

      <Route path="/dental-care/tmj-care/botox-treatment" element={<BotoxTmjDisordersPage />} />
      <Route path="/dental-care/tmj-care/botox-treatment/" element={<BotoxTmjDisordersPage />} />
      <Route path="/treatments/botox-treatment" element={<Navigate to="/dental-care/tmj-care/botox-treatment" replace />} />

      {/* Community Dentistry */}
      <Route path="/dental-care/community-dentistry/dental-health-camps" element={<DentalHealthCampsPage />} />
      <Route path="/dental-care/community-dentistry/dental-health-camps/" element={<DentalHealthCampsPage />} />
      <Route path="/treatments/dental-health-camps" element={<Navigate to="/dental-care/community-dentistry/dental-health-camps" replace />} />
      <Route path="/treatments/dental-health-camps/" element={<Navigate to="/dental-care/community-dentistry/dental-health-camps" replace />} />
      <Route path="/community-dentistry/dental-health-camps" element={<Navigate to="/dental-care/community-dentistry/dental-health-camps" replace />} />
      <Route path="/dental-health-camps" element={<Navigate to="/dental-care/community-dentistry/dental-health-camps" replace />} />

      <Route path="/dental-care/community-dentistry/oral-health-care" element={<OralHealthCarePage />} />
      <Route path="/dental-care/community-dentistry/oral-health-care/" element={<OralHealthCarePage />} />
      <Route path="/treatments/oral-health-care" element={<Navigate to="/dental-care/community-dentistry/oral-health-care" replace />} />
      <Route path="/treatments/oral-health-care/" element={<Navigate to="/dental-care/community-dentistry/oral-health-care" replace />} />
      <Route path="/community-dentistry/oral-health-care" element={<Navigate to="/dental-care/community-dentistry/oral-health-care" replace />} />
      <Route path="/oral-health-care" element={<Navigate to="/dental-care/community-dentistry/oral-health-care" replace />} />

      {/* ─── SKIN CARE HIERARCHICAL ROUTES ─── */}
      <Route path="/skin-care/laser-treatments/fractional-co2-laser" element={<FractionalCo2LaserPage />} />
      <Route path="/skin-care/laser-treatments/fractional-co2-laser/" element={<FractionalCo2LaserPage />} />
      <Route path="/skin-care/acne-scar-revision/fractional-co2-laser" element={<FractionalCo2LaserPage />} />
      <Route path="/cosmetic-care/laser-treatments/fractional-co2-laser" element={<FractionalCo2LaserPage />} />
      <Route path="/cosmetic-dermatology-laser-treatments/fractional-co2-laser" element={<Navigate to="/skin-care/laser-treatments/fractional-co2-laser" replace />} />
      <Route path="/fractional-co2-laser" element={<Navigate to="/skin-care/laser-treatments/fractional-co2-laser" replace />} />

      {/* ─── HAIR CARE HIERARCHICAL ROUTES ─── */}
      <Route path="/hair-care/growth-factor-therapy/gfc-hair" element={<GfcHairPage />} />
      <Route path="/hair-care/growth-factor-therapy/gfc-hair/" element={<GfcHairPage />} />
      <Route path="/hair-care/growth-factor-therapy/gfc-growth-factor-concentrate" element={<GfcHairPage />} />
      <Route path="/hair-restoration-treatments/gfc-growth-factor-concentrate" element={<Navigate to="/hair-care/growth-factor-therapy/gfc-hair" replace />} />
      <Route path="/gfc-hair" element={<Navigate to="/hair-care/growth-factor-therapy/gfc-hair" replace />} />

      <Route path="/hair-care/hair-transplant/fue-hair-transplant" element={<HairTransplantPage />} />
      <Route path="/hair-care/hair-transplant/fue-hair-transplant/" element={<HairTransplantPage />} />
      <Route path="/hair-care/hair-transplant/hair-transplant" element={<HairTransplantPage />} />
      <Route path="/hair-restoration-treatments/hair-transplant" element={<Navigate to="/hair-care/hair-transplant/fue-hair-transplant" replace />} />
      <Route path="/hair-transplant" element={<Navigate to="/hair-care/hair-transplant/fue-hair-transplant" replace />} />

      {/* ─── BODY CONTOURING HIERARCHICAL ROUTES ─── */}
      <Route path="/body-contouring/cryo-sculpting/cool-sculpting" element={<CryoSculptingPage />} />
      <Route path="/body-contouring/cryo-sculpting/cool-sculpting/" element={<CryoSculptingPage />} />
      <Route path="/body-contouring/cryo-sculpting/cryo-cool-sculpting" element={<CryoSculptingPage />} />
      <Route path="/body-contouring-wellness/cryo-cool-sculpting" element={<Navigate to="/body-contouring/cryo-sculpting/cool-sculpting" replace />} />
      <Route path="/cosmetic-dermatology-laser-treatments/cryo-cool-sculpting" element={<Navigate to="/body-contouring/cryo-sculpting/cool-sculpting" replace />} />
      <Route path="/cryo-sculpting" element={<Navigate to="/body-contouring/cryo-sculpting/cool-sculpting" replace />} />

      {/* Dynamic Departmental Category Routes */}
      <Route path="/dental-care/:subcategory/:id" element={<TreatmentDetailPage />} />
      <Route path="/skin-care/:subcategory/:id" element={<TreatmentDetailPage />} />
      <Route path="/hair-care/:subcategory/:id" element={<TreatmentDetailPage />} />
      <Route path="/body-contouring/:subcategory/:id" element={<TreatmentDetailPage />} />
      <Route path="/cosmetic-care/:subcategory/:id" element={<TreatmentDetailPage />} />

      {/* Generic Catalog Routes */}
      <Route path="/treatments/deep-teeth-cleaning" element={<Navigate to="/treatments/scaling-curettage" replace />} />
      <Route path="/treatments/multiple-visit-root-canal" element={<Navigate to="/treatments/multiple-visit-root-canal-treatment" replace />} />
      <Route path="/treatments/botox" element={<Navigate to="/treatments/botox-treatment" replace />} />
      <Route path="/treatments/:id" element={<TreatmentDetailPage />} />
      <Route path="/treatments/:id/" element={<TreatmentDetailPage />} />
      <Route path="/services" element={<Navigate to="/treatments" replace />} />
      <Route path="/services/:id" element={<TreatmentDetailPage />} />
      <Route path="/services/:id/" element={<TreatmentDetailPage />} />

      <Route path="/leadership/dr-a-bladbin-chairman-founder" element={<DrBladbinPage />} />
      <Route path="/leadership/dr-c-binila-bladbin-managing-director" element={<DrBinilaPage />} />
      <Route path="/leadership/dr-a-prabin-chief-executive-officer" element={<DrPrabinPage />} />

      {/* Dedicated Transformations Pages */}
      <Route path="/smile-transformations" element={<SmileTransformationsPage />} />
      <Route path="/transformations/smile" element={<Navigate to="/smile-transformations" replace />} />

      <Route path="/cosmetic-resurfacing" element={<CosmeticResurfacingPage />} />
      <Route path="/transformations/cosmetic-resurfacing" element={<Navigate to="/cosmetic-resurfacing" replace />} />
      <Route path="/transformations/skin" element={<Navigate to="/cosmetic-resurfacing" replace />} />

      <Route path="/hair-regrowth-results" element={<HairRegrowthResultsPage />} />
      <Route path="/transformations/hair-regrowth" element={<Navigate to="/hair-regrowth-results" replace />} />
      <Route path="/transformations/hair" element={<Navigate to="/hair-regrowth-results" replace />} />

      <Route path="/body-contouring-cases" element={<BodyContouringCasesPage />} />
      <Route path="/transformations/body-contouring" element={<Navigate to="/body-contouring-cases" replace />} />
      <Route path="/transformations/body" element={<Navigate to="/body-contouring-cases" replace />} />

      <Route path="/smile-stories" element={<SmileStoriesPage />} />
      <Route path="/transformations" element={<Navigate to="/smile-transformations" replace />} />
      <Route path="/before-after" element={<Navigate to="/smile-transformations" replace />} />
      <Route path="/gallery" element={<Navigate to="/smile-transformations" replace />} />
      <Route path="/camps" element={<DentalCampsPage />} />
      <Route path="/dental-camps" element={<DentalCampsPage />} />
      <Route path="/events" element={<EventsPage />} />
      <Route path="/medical-tourism" element={<MedicalTourismPage />} />
      <Route path="/medical-tourism/" element={<MedicalTourismPage />} />
      <Route path="/video-testimonials" element={<VideoTestimonialsPage />} />
      <Route path="/blog" element={<BlogsPage />} />
      <Route path="/blog/:slug" element={<BlogDetailsPage />} />
      <Route path="/reviews" element={<ReviewsPage />} />
      <Route path="/careers" element={<CareersPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/meet-our-team" element={<TeamPage />} />
      <Route path="/team" element={<Navigate to="/meet-our-team" replace />} />
      <Route path="/staff-profiles" element={<AdminStaffProfiles standalone={true} />} />
      <Route path="/staff" element={<Navigate to="/staff-profiles" replace />} />
      <Route path="/editorial-standards" element={<EditorialStandardsPage />} />
      <Route path="/clinical-editorial-standards" element={<Navigate to="/editorial-standards" replace />} />
      <Route path="/medical-editorial-policy" element={<Navigate to="/editorial-standards" replace />} />
      <Route path="/editorial-policy" element={<Navigate to="/editorial-standards" replace />} />
      <Route path="/terms-conditions" element={<TermsConditionsPage />} />
      <Route path="/terms-of-use" element={<Navigate to="/terms-conditions" replace />} />
      <Route path="/terms" element={<Navigate to="/terms-conditions" replace />} />
      <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
      <Route path="/privacy" element={<Navigate to="/privacy-policy" replace />} />
      {/* Fallback route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

