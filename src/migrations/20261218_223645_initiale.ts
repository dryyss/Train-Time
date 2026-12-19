import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_coachs_publics" AS ENUM('debutants', 'confirmes', 'competiteurs', 'seniors');
  CREATE TYPE "public"."enum_coachs_langues" AS ENUM('fr', 'en', 'es', 'pt', 'it', 'de', 'ar', 'zh');
  CREATE TYPE "public"."enum_coachs_lieux" AS ENUM('domicile', 'exterieur', 'salle_client', 'cabinet', 'visio');
  CREATE TYPE "public"."enum_coachs_statut" AS ENUM('brouillon', 'en_attente', 'verifie', 'refuse', 'suspendu');
  CREATE TYPE "public"."enum_coachs_metier" AS ENUM('coach_sportif', 'dieteticien', 'psychologue', 'preparateur_mental');
  CREATE TYPE "public"."enum_coachs_politique_annulation" AS ENUM('souple', 'moderee', 'stricte');
  CREATE TYPE "public"."enum_justificatifs_type" AS ENUM('diplome', 'carte_professionnelle', 'assurance');
  CREATE TYPE "public"."enum_justificatifs_statut" AS ENUM('a_verifier', 'valide', 'refuse');
  CREATE TYPE "public"."enum_reservations_statut" AS ENUM('en_attente_paiement', 'confirmee', 'terminee', 'expiree', 'annulee_eleve', 'annulee_coach', 'litige');
  CREATE TYPE "public"."enum_reservations_lieu" AS ENUM('domicile', 'exterieur', 'salle_client', 'cabinet', 'visio');
  CREATE TYPE "public"."enum_reservations_origine" AS ENUM('plateforme', 'coach');
  CREATE TYPE "public"."enum_reservations_politique_annulation" AS ENUM('souple', 'moderee', 'stricte');
  CREATE TYPE "public"."enum_paiements_type" AS ENUM('encaissement', 'versement', 'remboursement');
  CREATE TYPE "public"."enum_paiements_statut" AS ENUM('en_attente', 'reussi', 'echoue');
  CREATE TYPE "public"."enum_paiements_prestataire" AS ENUM('stripe', 'simulation');
  CREATE TYPE "public"."enum_avis_statut" AS ENUM('publie', 'masque');
  CREATE TYPE "public"."enum_litiges_motif" AS ENUM('seance_non_realisee', 'absence', 'seance_ecourtee', 'non_conforme', 'comportement', 'autre');
  CREATE TYPE "public"."enum_litiges_statut_reservation_avant" AS ENUM('confirmee', 'terminee');
  CREATE TYPE "public"."enum_litiges_statut" AS ENUM('ouvert', 'en_cours', 'rembourse', 'verse_au_coach', 'rejete');
  CREATE TYPE "public"."enum_utilisateurs_roles" AS ENUM('eleve', 'coach');
  CREATE TYPE "public"."enum_liste_attente_role" AS ENUM('eleve', 'coach');
  CREATE TYPE "public"."enum_sports_categorie" AS ENUM('forme', 'corps_esprit', 'combat', 'raquette', 'collectif', 'eau', 'plein_air', 'danse');
  CREATE TYPE "public"."enum_sports_univers" AS ENUM('sport', 'esport');
  CREATE TABLE "coachs_publics" (
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"value" "enum_coachs_publics",
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL
  );
  
  CREATE TABLE "coachs_langues" (
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"value" "enum_coachs_langues",
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL
  );
  
  CREATE TABLE "coachs_lieux" (
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"value" "enum_coachs_lieux",
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL
  );
  
  CREATE TABLE "coachs_disponibilites" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"jour" numeric NOT NULL,
  	"debut" varchar NOT NULL,
  	"fin" varchar NOT NULL
  );
  
  CREATE TABLE "coachs" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"utilisateur_id" uuid NOT NULL,
  	"statut" "enum_coachs_statut" DEFAULT 'brouillon' NOT NULL,
  	"motif_refus" varchar,
  	"verifie_le" timestamp(3) with time zone,
  	"verifie_par_id" uuid,
  	"metier" "enum_coachs_metier" DEFAULT 'coach_sportif' NOT NULL,
  	"numero_rpps" varchar,
  	"nom_affiche" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"accroche" varchar,
  	"presentation" varchar,
  	"photo_id" uuid,
  	"tarif_seance" numeric,
  	"duree_seance" numeric DEFAULT 60,
  	"adresse_cabinet" varchar,
  	"rayon_km" numeric,
  	"precisions_salle" varchar,
  	"ville" varchar,
  	"code_postal" varchar,
  	"code_commune" varchar,
  	"latitude" numeric,
  	"longitude" numeric,
  	"politique_annulation" "enum_coachs_politique_annulation" DEFAULT 'moderee',
  	"coach_fondateur" boolean DEFAULT false,
  	"assurance_controlee" boolean DEFAULT false,
  	"stripe_compte_id" varchar,
  	"paiements_actifs" boolean DEFAULT false,
  	"note_moyenne" numeric,
  	"nombre_avis" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "coachs_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"sports_id" uuid
  );
  
  CREATE TABLE "justificatifs" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"coach_id" uuid NOT NULL,
  	"type" "enum_justificatifs_type" NOT NULL,
  	"statut" "enum_justificatifs_statut" DEFAULT 'a_verifier' NOT NULL,
  	"commentaire" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "reservations" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"statut" "enum_reservations_statut" DEFAULT 'en_attente_paiement' NOT NULL,
  	"eleve_id" uuid NOT NULL,
  	"coach_id" uuid NOT NULL,
  	"sport_id" uuid,
  	"debut" timestamp(3) with time zone NOT NULL,
  	"fin" timestamp(3) with time zone NOT NULL,
  	"lieu" "enum_reservations_lieu" NOT NULL,
  	"adresse" varchar,
  	"message" varchar,
  	"prix" numeric NOT NULL,
  	"origine" "enum_reservations_origine" DEFAULT 'plateforme' NOT NULL,
  	"taux_commission" numeric NOT NULL,
  	"commission" numeric NOT NULL,
  	"montant_coach" numeric NOT NULL,
  	"politique_annulation" "enum_reservations_politique_annulation" NOT NULL,
  	"regle_annulation_total_jusqua_heures" numeric NOT NULL,
  	"regle_annulation_partiel_jusqua_heures" numeric NOT NULL,
  	"regle_annulation_partiel_pourcentage" numeric NOT NULL,
  	"annulee_le" timestamp(3) with time zone,
  	"montant_rembourse" numeric,
  	"reference_paiement" varchar,
  	"expire_le" timestamp(3) with time zone,
  	"payee_le" timestamp(3) with time zone,
  	"terminee_le" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "paiements" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"reservation_id" uuid NOT NULL,
  	"type" "enum_paiements_type" NOT NULL,
  	"montant" numeric NOT NULL,
  	"statut" "enum_paiements_statut" DEFAULT 'en_attente' NOT NULL,
  	"prestataire" "enum_paiements_prestataire" NOT NULL,
  	"reference" varchar,
  	"evenement_id" varchar,
  	"details" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "avis" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"reservation_id" uuid NOT NULL,
  	"eleve_id" uuid NOT NULL,
  	"coach_id" uuid NOT NULL,
  	"date_seance" timestamp(3) with time zone NOT NULL,
  	"note" numeric NOT NULL,
  	"commentaire" varchar,
  	"reponse_coach" varchar,
  	"repondu_le" timestamp(3) with time zone,
  	"statut" "enum_avis_statut" DEFAULT 'publie' NOT NULL,
  	"motif_masquage" varchar,
  	"masque_le" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "litiges" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"reservation_id" uuid NOT NULL,
  	"ouvert_par_id" uuid NOT NULL,
  	"motif" "enum_litiges_motif" NOT NULL,
  	"description" varchar NOT NULL,
  	"statut_reservation_avant" "enum_litiges_statut_reservation_avant",
  	"statut" "enum_litiges_statut" DEFAULT 'ouvert' NOT NULL,
  	"decision" varchar,
  	"traite_le" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "utilisateurs_roles" (
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"value" "enum_utilisateurs_roles",
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL
  );
  
  CREATE TABLE "utilisateurs" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"auth0_id" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"prenom" varchar,
  	"nom" varchar,
  	"telephone" varchar,
  	"majeur_confirme_le" timestamp(3) with time zone,
  	"conditions_acceptees_le" timestamp(3) with time zone,
  	"conditions_version" varchar,
  	"suspendu" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "liste_attente" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"role" "enum_liste_attente_role" NOT NULL,
  	"prenom" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"ville" varchar,
  	"sport" varchar,
  	"coach_gaming" boolean DEFAULT false,
  	"consentement" boolean DEFAULT false NOT NULL,
  	"consentement_version" varchar NOT NULL,
  	"consentement_le" timestamp(3) with time zone NOT NULL,
  	"empreinte_ip" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "sports" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"nom" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"categorie" "enum_sports_categorie" NOT NULL,
  	"univers" "enum_sports_univers" DEFAULT 'sport' NOT NULL,
  	"actif" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "sports_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "media" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"alt" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_vignette_url" varchar,
  	"sizes_vignette_width" numeric,
  	"sizes_vignette_height" numeric,
  	"sizes_vignette_mime_type" varchar,
  	"sizes_vignette_filesize" numeric,
  	"sizes_vignette_filename" varchar,
  	"sizes_carte_url" varchar,
  	"sizes_carte_width" numeric,
  	"sizes_carte_height" numeric,
  	"sizes_carte_mime_type" varchar,
  	"sizes_carte_filesize" numeric,
  	"sizes_carte_filename" varchar
  );
  
  CREATE TABLE "admins_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "admins" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"nom" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload_kv" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"coachs_id" uuid,
  	"justificatifs_id" uuid,
  	"reservations_id" uuid,
  	"paiements_id" uuid,
  	"avis_id" uuid,
  	"litiges_id" uuid,
  	"utilisateurs_id" uuid,
  	"liste_attente_id" uuid,
  	"sports_id" uuid,
  	"media_id" uuid,
  	"admins_id" uuid
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"admins_id" uuid
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "reglages" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"taux_commission_standard" numeric DEFAULT 15 NOT NULL,
  	"taux_commission_client_apporte" numeric DEFAULT 5 NOT NULL,
  	"taux_commission_specialiste" numeric DEFAULT 0 NOT NULL,
  	"delai_validation_auto_heures" numeric DEFAULT 48 NOT NULL,
  	"reservation_delai_min_heures" numeric DEFAULT 12 NOT NULL,
  	"reservation_horizon_jours" numeric DEFAULT 28 NOT NULL,
  	"annulation_souple_total_jusqua_heures" numeric DEFAULT 24 NOT NULL,
  	"annulation_souple_partiel_jusqua_heures" numeric DEFAULT 24 NOT NULL,
  	"annulation_souple_partiel_pourcentage" numeric DEFAULT 0 NOT NULL,
  	"annulation_moderee_total_jusqua_heures" numeric DEFAULT 48 NOT NULL,
  	"annulation_moderee_partiel_jusqua_heures" numeric DEFAULT 24 NOT NULL,
  	"annulation_moderee_partiel_pourcentage" numeric DEFAULT 50 NOT NULL,
  	"annulation_stricte_total_jusqua_heures" numeric DEFAULT 168 NOT NULL,
  	"annulation_stricte_partiel_jusqua_heures" numeric DEFAULT 48 NOT NULL,
  	"annulation_stricte_partiel_pourcentage" numeric DEFAULT 50 NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "coachs_publics" ADD CONSTRAINT "coachs_publics_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."coachs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "coachs_langues" ADD CONSTRAINT "coachs_langues_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."coachs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "coachs_lieux" ADD CONSTRAINT "coachs_lieux_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."coachs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "coachs_disponibilites" ADD CONSTRAINT "coachs_disponibilites_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."coachs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "coachs" ADD CONSTRAINT "coachs_utilisateur_id_utilisateurs_id_fk" FOREIGN KEY ("utilisateur_id") REFERENCES "public"."utilisateurs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "coachs" ADD CONSTRAINT "coachs_verifie_par_id_admins_id_fk" FOREIGN KEY ("verifie_par_id") REFERENCES "public"."admins"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "coachs" ADD CONSTRAINT "coachs_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "coachs_rels" ADD CONSTRAINT "coachs_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."coachs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "coachs_rels" ADD CONSTRAINT "coachs_rels_sports_fk" FOREIGN KEY ("sports_id") REFERENCES "public"."sports"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "justificatifs" ADD CONSTRAINT "justificatifs_coach_id_coachs_id_fk" FOREIGN KEY ("coach_id") REFERENCES "public"."coachs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "reservations" ADD CONSTRAINT "reservations_eleve_id_utilisateurs_id_fk" FOREIGN KEY ("eleve_id") REFERENCES "public"."utilisateurs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "reservations" ADD CONSTRAINT "reservations_coach_id_coachs_id_fk" FOREIGN KEY ("coach_id") REFERENCES "public"."coachs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "reservations" ADD CONSTRAINT "reservations_sport_id_sports_id_fk" FOREIGN KEY ("sport_id") REFERENCES "public"."sports"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "paiements" ADD CONSTRAINT "paiements_reservation_id_reservations_id_fk" FOREIGN KEY ("reservation_id") REFERENCES "public"."reservations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "avis" ADD CONSTRAINT "avis_reservation_id_reservations_id_fk" FOREIGN KEY ("reservation_id") REFERENCES "public"."reservations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "avis" ADD CONSTRAINT "avis_eleve_id_utilisateurs_id_fk" FOREIGN KEY ("eleve_id") REFERENCES "public"."utilisateurs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "avis" ADD CONSTRAINT "avis_coach_id_coachs_id_fk" FOREIGN KEY ("coach_id") REFERENCES "public"."coachs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "litiges" ADD CONSTRAINT "litiges_reservation_id_reservations_id_fk" FOREIGN KEY ("reservation_id") REFERENCES "public"."reservations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "litiges" ADD CONSTRAINT "litiges_ouvert_par_id_utilisateurs_id_fk" FOREIGN KEY ("ouvert_par_id") REFERENCES "public"."utilisateurs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "utilisateurs_roles" ADD CONSTRAINT "utilisateurs_roles_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."utilisateurs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sports_texts" ADD CONSTRAINT "sports_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."sports"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "admins_sessions" ADD CONSTRAINT "admins_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_coachs_fk" FOREIGN KEY ("coachs_id") REFERENCES "public"."coachs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_justificatifs_fk" FOREIGN KEY ("justificatifs_id") REFERENCES "public"."justificatifs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_reservations_fk" FOREIGN KEY ("reservations_id") REFERENCES "public"."reservations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_paiements_fk" FOREIGN KEY ("paiements_id") REFERENCES "public"."paiements"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_avis_fk" FOREIGN KEY ("avis_id") REFERENCES "public"."avis"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_litiges_fk" FOREIGN KEY ("litiges_id") REFERENCES "public"."litiges"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_utilisateurs_fk" FOREIGN KEY ("utilisateurs_id") REFERENCES "public"."utilisateurs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_liste_attente_fk" FOREIGN KEY ("liste_attente_id") REFERENCES "public"."liste_attente"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_sports_fk" FOREIGN KEY ("sports_id") REFERENCES "public"."sports"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_admins_fk" FOREIGN KEY ("admins_id") REFERENCES "public"."admins"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "coachs_publics_order_idx" ON "coachs_publics" USING btree ("order");
  CREATE INDEX "coachs_publics_parent_idx" ON "coachs_publics" USING btree ("parent_id");
  CREATE INDEX "coachs_langues_order_idx" ON "coachs_langues" USING btree ("order");
  CREATE INDEX "coachs_langues_parent_idx" ON "coachs_langues" USING btree ("parent_id");
  CREATE INDEX "coachs_lieux_order_idx" ON "coachs_lieux" USING btree ("order");
  CREATE INDEX "coachs_lieux_parent_idx" ON "coachs_lieux" USING btree ("parent_id");
  CREATE INDEX "coachs_disponibilites_order_idx" ON "coachs_disponibilites" USING btree ("_order");
  CREATE INDEX "coachs_disponibilites_parent_id_idx" ON "coachs_disponibilites" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "coachs_utilisateur_idx" ON "coachs" USING btree ("utilisateur_id");
  CREATE INDEX "coachs_statut_idx" ON "coachs" USING btree ("statut");
  CREATE INDEX "coachs_verifie_par_idx" ON "coachs" USING btree ("verifie_par_id");
  CREATE INDEX "coachs_metier_idx" ON "coachs" USING btree ("metier");
  CREATE UNIQUE INDEX "coachs_slug_idx" ON "coachs" USING btree ("slug");
  CREATE INDEX "coachs_photo_idx" ON "coachs" USING btree ("photo_id");
  CREATE INDEX "coachs_code_commune_idx" ON "coachs" USING btree ("code_commune");
  CREATE INDEX "coachs_stripe_compte_id_idx" ON "coachs" USING btree ("stripe_compte_id");
  CREATE INDEX "coachs_updated_at_idx" ON "coachs" USING btree ("updated_at");
  CREATE INDEX "coachs_created_at_idx" ON "coachs" USING btree ("created_at");
  CREATE INDEX "coachs_rels_order_idx" ON "coachs_rels" USING btree ("order");
  CREATE INDEX "coachs_rels_parent_idx" ON "coachs_rels" USING btree ("parent_id");
  CREATE INDEX "coachs_rels_path_idx" ON "coachs_rels" USING btree ("path");
  CREATE INDEX "coachs_rels_sports_id_idx" ON "coachs_rels" USING btree ("sports_id");
  CREATE INDEX "justificatifs_coach_idx" ON "justificatifs" USING btree ("coach_id");
  CREATE INDEX "justificatifs_updated_at_idx" ON "justificatifs" USING btree ("updated_at");
  CREATE INDEX "justificatifs_created_at_idx" ON "justificatifs" USING btree ("created_at");
  CREATE UNIQUE INDEX "justificatifs_filename_idx" ON "justificatifs" USING btree ("filename");
  CREATE INDEX "reservations_statut_idx" ON "reservations" USING btree ("statut");
  CREATE INDEX "reservations_eleve_idx" ON "reservations" USING btree ("eleve_id");
  CREATE INDEX "reservations_coach_idx" ON "reservations" USING btree ("coach_id");
  CREATE INDEX "reservations_sport_idx" ON "reservations" USING btree ("sport_id");
  CREATE INDEX "reservations_debut_idx" ON "reservations" USING btree ("debut");
  CREATE INDEX "reservations_reference_paiement_idx" ON "reservations" USING btree ("reference_paiement");
  CREATE INDEX "reservations_expire_le_idx" ON "reservations" USING btree ("expire_le");
  CREATE INDEX "reservations_updated_at_idx" ON "reservations" USING btree ("updated_at");
  CREATE INDEX "reservations_created_at_idx" ON "reservations" USING btree ("created_at");
  CREATE INDEX "coach_debut_idx" ON "reservations" USING btree ("coach_id","debut");
  CREATE INDEX "paiements_reservation_idx" ON "paiements" USING btree ("reservation_id");
  CREATE INDEX "paiements_reference_idx" ON "paiements" USING btree ("reference");
  CREATE UNIQUE INDEX "paiements_evenement_id_idx" ON "paiements" USING btree ("evenement_id");
  CREATE INDEX "paiements_updated_at_idx" ON "paiements" USING btree ("updated_at");
  CREATE INDEX "paiements_created_at_idx" ON "paiements" USING btree ("created_at");
  CREATE UNIQUE INDEX "avis_reservation_idx" ON "avis" USING btree ("reservation_id");
  CREATE INDEX "avis_eleve_idx" ON "avis" USING btree ("eleve_id");
  CREATE INDEX "avis_coach_idx" ON "avis" USING btree ("coach_id");
  CREATE INDEX "avis_statut_idx" ON "avis" USING btree ("statut");
  CREATE INDEX "avis_updated_at_idx" ON "avis" USING btree ("updated_at");
  CREATE INDEX "avis_created_at_idx" ON "avis" USING btree ("created_at");
  CREATE INDEX "litiges_reservation_idx" ON "litiges" USING btree ("reservation_id");
  CREATE INDEX "litiges_ouvert_par_idx" ON "litiges" USING btree ("ouvert_par_id");
  CREATE INDEX "litiges_statut_idx" ON "litiges" USING btree ("statut");
  CREATE INDEX "litiges_updated_at_idx" ON "litiges" USING btree ("updated_at");
  CREATE INDEX "litiges_created_at_idx" ON "litiges" USING btree ("created_at");
  CREATE INDEX "utilisateurs_roles_order_idx" ON "utilisateurs_roles" USING btree ("order");
  CREATE INDEX "utilisateurs_roles_parent_idx" ON "utilisateurs_roles" USING btree ("parent_id");
  CREATE UNIQUE INDEX "utilisateurs_auth0_id_idx" ON "utilisateurs" USING btree ("auth0_id");
  CREATE UNIQUE INDEX "utilisateurs_email_idx" ON "utilisateurs" USING btree ("email");
  CREATE INDEX "utilisateurs_updated_at_idx" ON "utilisateurs" USING btree ("updated_at");
  CREATE INDEX "utilisateurs_created_at_idx" ON "utilisateurs" USING btree ("created_at");
  CREATE UNIQUE INDEX "liste_attente_email_idx" ON "liste_attente" USING btree ("email");
  CREATE INDEX "liste_attente_consentement_le_idx" ON "liste_attente" USING btree ("consentement_le");
  CREATE INDEX "liste_attente_empreinte_ip_idx" ON "liste_attente" USING btree ("empreinte_ip");
  CREATE INDEX "liste_attente_updated_at_idx" ON "liste_attente" USING btree ("updated_at");
  CREATE INDEX "liste_attente_created_at_idx" ON "liste_attente" USING btree ("created_at");
  CREATE UNIQUE INDEX "sports_slug_idx" ON "sports" USING btree ("slug");
  CREATE INDEX "sports_updated_at_idx" ON "sports" USING btree ("updated_at");
  CREATE INDEX "sports_created_at_idx" ON "sports" USING btree ("created_at");
  CREATE INDEX "sports_texts_order_parent" ON "sports_texts" USING btree ("order","parent_id");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_vignette_sizes_vignette_filename_idx" ON "media" USING btree ("sizes_vignette_filename");
  CREATE INDEX "media_sizes_carte_sizes_carte_filename_idx" ON "media" USING btree ("sizes_carte_filename");
  CREATE INDEX "admins_sessions_order_idx" ON "admins_sessions" USING btree ("_order");
  CREATE INDEX "admins_sessions_parent_id_idx" ON "admins_sessions" USING btree ("_parent_id");
  CREATE INDEX "admins_updated_at_idx" ON "admins" USING btree ("updated_at");
  CREATE INDEX "admins_created_at_idx" ON "admins" USING btree ("created_at");
  CREATE UNIQUE INDEX "admins_email_idx" ON "admins" USING btree ("email");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_coachs_id_idx" ON "payload_locked_documents_rels" USING btree ("coachs_id");
  CREATE INDEX "payload_locked_documents_rels_justificatifs_id_idx" ON "payload_locked_documents_rels" USING btree ("justificatifs_id");
  CREATE INDEX "payload_locked_documents_rels_reservations_id_idx" ON "payload_locked_documents_rels" USING btree ("reservations_id");
  CREATE INDEX "payload_locked_documents_rels_paiements_id_idx" ON "payload_locked_documents_rels" USING btree ("paiements_id");
  CREATE INDEX "payload_locked_documents_rels_avis_id_idx" ON "payload_locked_documents_rels" USING btree ("avis_id");
  CREATE INDEX "payload_locked_documents_rels_litiges_id_idx" ON "payload_locked_documents_rels" USING btree ("litiges_id");
  CREATE INDEX "payload_locked_documents_rels_utilisateurs_id_idx" ON "payload_locked_documents_rels" USING btree ("utilisateurs_id");
  CREATE INDEX "payload_locked_documents_rels_liste_attente_id_idx" ON "payload_locked_documents_rels" USING btree ("liste_attente_id");
  CREATE INDEX "payload_locked_documents_rels_sports_id_idx" ON "payload_locked_documents_rels" USING btree ("sports_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_admins_id_idx" ON "payload_locked_documents_rels" USING btree ("admins_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_admins_id_idx" ON "payload_preferences_rels" USING btree ("admins_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "coachs_publics" CASCADE;
  DROP TABLE "coachs_langues" CASCADE;
  DROP TABLE "coachs_lieux" CASCADE;
  DROP TABLE "coachs_disponibilites" CASCADE;
  DROP TABLE "coachs" CASCADE;
  DROP TABLE "coachs_rels" CASCADE;
  DROP TABLE "justificatifs" CASCADE;
  DROP TABLE "reservations" CASCADE;
  DROP TABLE "paiements" CASCADE;
  DROP TABLE "avis" CASCADE;
  DROP TABLE "litiges" CASCADE;
  DROP TABLE "utilisateurs_roles" CASCADE;
  DROP TABLE "utilisateurs" CASCADE;
  DROP TABLE "liste_attente" CASCADE;
  DROP TABLE "sports" CASCADE;
  DROP TABLE "sports_texts" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "admins_sessions" CASCADE;
  DROP TABLE "admins" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "reglages" CASCADE;
  DROP TYPE "public"."enum_coachs_publics";
  DROP TYPE "public"."enum_coachs_langues";
  DROP TYPE "public"."enum_coachs_lieux";
  DROP TYPE "public"."enum_coachs_statut";
  DROP TYPE "public"."enum_coachs_metier";
  DROP TYPE "public"."enum_coachs_politique_annulation";
  DROP TYPE "public"."enum_justificatifs_type";
  DROP TYPE "public"."enum_justificatifs_statut";
  DROP TYPE "public"."enum_reservations_statut";
  DROP TYPE "public"."enum_reservations_lieu";
  DROP TYPE "public"."enum_reservations_origine";
  DROP TYPE "public"."enum_reservations_politique_annulation";
  DROP TYPE "public"."enum_paiements_type";
  DROP TYPE "public"."enum_paiements_statut";
  DROP TYPE "public"."enum_paiements_prestataire";
  DROP TYPE "public"."enum_avis_statut";
  DROP TYPE "public"."enum_litiges_motif";
  DROP TYPE "public"."enum_litiges_statut_reservation_avant";
  DROP TYPE "public"."enum_litiges_statut";
  DROP TYPE "public"."enum_utilisateurs_roles";
  DROP TYPE "public"."enum_liste_attente_role";
  DROP TYPE "public"."enum_sports_categorie";
  DROP TYPE "public"."enum_sports_univers";`)
}
