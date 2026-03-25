--
-- PostgreSQL database cluster dump
--

\restrict A0gr4ajgwBZgp9Kq3FhTT4gFVuOc9F3zRWfOyno9weLCm9mvE3jOyzPbOwzjhmm

SET default_transaction_read_only = off;

SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;

--
-- Roles
--

CREATE ROLE postgres;
ALTER ROLE postgres WITH SUPERUSER INHERIT CREATEROLE CREATEDB LOGIN REPLICATION BYPASSRLS;






\unrestrict A0gr4ajgwBZgp9Kq3FhTT4gFVuOc9F3zRWfOyno9weLCm9mvE3jOyzPbOwzjhmm

--
-- Databases
--

--
-- Database "template1" dump
--

\connect template1

--
-- PostgreSQL database dump
--

\restrict kmc2XilBLvMEds0mN8dVCCp9RfGBMvJAvDFXFoAREmBACOUcFEwZLaWWWa7ia4m

-- Dumped from database version 14.20 (Ubuntu 14.20-0ubuntu0.22.04.1)
-- Dumped by pg_dump version 14.20 (Ubuntu 14.20-0ubuntu0.22.04.1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- PostgreSQL database dump complete
--

\unrestrict kmc2XilBLvMEds0mN8dVCCp9RfGBMvJAvDFXFoAREmBACOUcFEwZLaWWWa7ia4m

--
-- Database "dashboard" dump
--

--
-- PostgreSQL database dump
--

\restrict k7XJXp37pQxZykDwqrt7TFvA5MoNKwcpgO3zClIl5mhNwcaUOYqn654Blw4kHIT

-- Dumped from database version 14.20 (Ubuntu 14.20-0ubuntu0.22.04.1)
-- Dumped by pg_dump version 14.20 (Ubuntu 14.20-0ubuntu0.22.04.1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: dashboard; Type: DATABASE; Schema: -; Owner: postgres
--

CREATE DATABASE dashboard WITH TEMPLATE = template0 ENCODING = 'UTF8' LOCALE = 'en_US.UTF-8';


ALTER DATABASE dashboard OWNER TO postgres;

\unrestrict k7XJXp37pQxZykDwqrt7TFvA5MoNKwcpgO3zClIl5mhNwcaUOYqn654Blw4kHIT
\connect dashboard
\restrict k7XJXp37pQxZykDwqrt7TFvA5MoNKwcpgO3zClIl5mhNwcaUOYqn654Blw4kHIT

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: faculty_info; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.faculty_info (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    rank character varying(100) NOT NULL,
    email character varying(254) NOT NULL,
    phone character varying(20) NOT NULL,
    office character varying(50) NOT NULL,
    research_interests text,
    remarks text
);


ALTER TABLE public.faculty_info OWNER TO postgres;

--
-- Name: faculty_info_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.faculty_info_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.faculty_info_id_seq OWNER TO postgres;

--
-- Name: faculty_info_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.faculty_info_id_seq OWNED BY public.faculty_info.id;


--
-- Name: faculty_info id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.faculty_info ALTER COLUMN id SET DEFAULT nextval('public.faculty_info_id_seq'::regclass);


--
-- Data for Name: faculty_info; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.faculty_info (id, name, rank, email, phone, office, research_interests, remarks) FROM stdin;
\.


--
-- Name: faculty_info_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.faculty_info_id_seq', 1, false);


--
-- Name: faculty_info faculty_info_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.faculty_info
    ADD CONSTRAINT faculty_info_email_key UNIQUE (email);


--
-- Name: faculty_info faculty_info_phone_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.faculty_info
    ADD CONSTRAINT faculty_info_phone_key UNIQUE (phone);


--
-- Name: faculty_info faculty_info_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.faculty_info
    ADD CONSTRAINT faculty_info_pkey PRIMARY KEY (id);


--
-- PostgreSQL database dump complete
--

\unrestrict k7XJXp37pQxZykDwqrt7TFvA5MoNKwcpgO3zClIl5mhNwcaUOYqn654Blw4kHIT

--
-- Database "postgres" dump
--

\connect postgres

--
-- PostgreSQL database dump
--

\restrict yyI4eVo3VCfY3ImeK1IxOh4PA9vq9qTnvShoQAqMQwQMBHiFpRNQUCixc3gqCWp

-- Dumped from database version 14.20 (Ubuntu 14.20-0ubuntu0.22.04.1)
-- Dumped by pg_dump version 14.20 (Ubuntu 14.20-0ubuntu0.22.04.1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- PostgreSQL database dump complete
--

\unrestrict yyI4eVo3VCfY3ImeK1IxOh4PA9vq9qTnvShoQAqMQwQMBHiFpRNQUCixc3gqCWp

--
-- PostgreSQL database cluster dump complete
--

