import type { ProtocolId } from '../types';

// ─── Protocol Profiles ────────────────────────────────────────────────────────

export const protocolProfiles: Record<ProtocolId, { name: string; overview: string; color: string }> = {
  generic: {
    name: 'Generic SSI',
    color: '#64748B',
    overview: 'The abstract SSI ecosystem. Understand the trust triangle (Issuer → Holder → Verifier), digital signatures, device binding, and selective disclosure — independent of any specific standard or deployment.',
  },
  mdoc: {
    name: 'mDoc / ISO 18013-5',
    color: '#2563EB',
    overview: 'ISO/IEC 18013-5 defines the mobile Document (mDoc) — originally designed for mobile driver\'s licences (mDL). Credentials are CBOR-encoded with a Mobile Security Object (MSO) that individually hashes each claim. Proximity transport uses BLE/NFC with ECDH session encryption. Online transport is defined by ISO 18013-7. The issuer\'s Document Signer Certificate (DSC) travels with the credential, so a verifier that already holds the IACA root can validate it offline.',
  },
  eudi: {
    name: 'EUDI Wallet',
    color: '#003399',
    overview: 'The EU Digital Identity Wallet (eIDAS 2.0 / EUDI ARF) is Europe\'s pan-EU framework. It mandates both mDoc and SD-JWT VC credential formats, a WSCD assessed at assurance level high for PID keys, trusted lists for issuers, registration plus access certificates for relying parties, and OpenID4VC protocols for issuance and online presentation. Covers PID (Person Identification Data) and attestations of attributes, including QEAA. Content checked against ARF 3.0 (July 2026).',
  },
  apple: {
    name: 'Apple Wallet',
    color: '#1C1C1E',
    overview: 'Apple Wallet implements ISO 18013-5 mDoc for US driver\'s licences and state IDs, and for Digital ID, which is created from a US passport. Signing keys are protected by the Secure Enclave. In person it uses ISO 18013-5 proximity. Online, Safari uses the DC-API with ISO 18013-7 Annex C, and apps use PassKit; both encrypt the response with HPKE instead of the proximity session encryption.',
  },
  sdjwt: {
    name: 'SD-JWT VC',
    color: '#F97316',
    overview: 'SD-JWT VC is the IETF credential format built on SD-JWT (RFC 9901, November 2025). The VC profile itself is approved and in the RFC Editor queue as of December 2026. It uses JSON and JWT, familiar to web developers. Selective disclosure works via salted hash commitments: selectively disclosable claims are replaced by digests in the JWT; the plaintext Disclosure strings are sent separately. Holder binding uses a cnf (confirmation) claim with a JWK. Presented via OpenID4VP with a Key Binding JWT.',
  },
  w3cvc: {
    name: 'W3C VC 2.0',
    color: '#7C3AED',
    overview: 'W3C Verifiable Credentials Data Model 2.0 (Recommendation, May 2025) is the foundational W3C standard for interoperable credentials. It uses JSON-LD for rich semantics and supports multiple proof formats: Data Integrity proofs (ecdsa-rdfc-2019, eddsa-rdfc-2022, and ecdsa-sd-2023 or bbs-2023 for selective disclosure) and JOSE/COSE. Issuers and holders are identified by URLs, often DIDs, but DIDs are not required. Status checking can use Bitstring Status List v1.0. Presented as a Verifiable Presentation (VP), for example via OID4VP.',
  },
};

// ─── Threats ──────────────────────────────────────────────────────────────────

export const threats = [
  {
    id: 'forgery',
    name: 'Credential Forgery',
    description: 'An attacker creates a fake credential from scratch — claiming to be a government, DMV, or other trusted issuer.',
    countermeasure: 'Digital signatures',
    mechanism: 'The issuer signs with its HSM-protected private key. Anyone can verify with the public key (from DSC or JWK). Without the private key, no valid signature can be produced. ECDSA or EdDSA make this computationally infeasible to forge.',
  },
  {
    id: 'tamper',
    name: 'Credential Tampering',
    description: 'An attacker modifies a real credential — changing the name, date of birth, expiry date, or other claims.',
    countermeasure: 'Signature over full content',
    mechanism: 'Any change to the signed content invalidates the issuer\'s signature. In mDoc, each claim is individually hashed in the MSO — changing a single byte in any field is immediately detectable.',
  },
  {
    id: 'replay',
    name: 'Replay Attack',
    description: 'An attacker intercepts a valid presentation response and re-sends it to a different verifier or later session.',
    countermeasure: 'Nonces + session binding',
    mechanism: 'Every presentation request contains fresh session data: a random nonce online, or ephemeral reader and device keys in ISO 18013-5 proximity. The wallet signs over it (DeviceAuthentication or KB-JWT). A replayed response does not match the current session and is rejected.',
  },
  {
    id: 'cloning',
    name: 'Credential Cloning',
    description: 'An attacker copies a credential (and its keys) to a different device, enabling multiple people to use the same credential.',
    countermeasure: 'Device binding via WSCD',
    mechanism: 'The private device key is generated and stored in secure hardware designed never to export it. Every device-bound presentation requires a fresh signature from that key, so a copied credential file is useless without the original key. The strength depends on how the hardware was evaluated.',
  },
  {
    id: 'mitm',
    name: 'Man-in-the-Middle',
    description: 'An attacker intercepts communication between holder and verifier, reading or modifying credential data.',
    countermeasure: 'Verifier authentication + transport encryption',
    mechanism: 'TLS encrypts online transport, and OID4VP or DC-API responses can also be encrypted end to end. DC-API provides origin binding. In ISO 18013-5 proximity, ECDH key exchange creates per-session symmetric keys for AES-256-GCM encryption.',
  },
  {
    id: 'tracking',
    name: 'Tracking & Profiling',
    description: 'The issuer learns when and where credentials are used. Verifiers correlate presentations to build a holder profile.',
    countermeasure: 'No phone-home + selective disclosure + batch issuance',
    mechanism: 'No phone-home: the verifier validates the signature locally, and a status list covers many credentials at once, so the issuer does not learn which one was checked. Limits: with salted-hash formats (mDoc, SD-JWT) the signature, digests and device key are the same every time, so verifiers can link repeated use. Batches of one-time credentials mitigate that. Issuer and verifier colluding can still link; only zero-knowledge proofs address it.',
  },
  {
    id: 'overcollect',
    name: 'Over-Collection',
    description: 'A verifier requests more personal data than necessary — e.g., full date of birth when only age ≥18 is needed.',
    countermeasure: 'Selective disclosure + user approval',
    mechanism: 'mDoc and SD-JWT support per-field disclosure. The wallet shows exactly what is requested. An age-over-18 attribute can be disclosed instead of the full DOB, if the issuer included it. In the EUDI ecosystem the wallet also warns when a verifier asks for more than it registered.',
  },
  {
    id: 'unauthorized',
    name: 'Unauthorized Verification',
    description: 'A rogue app or phishing site attempts to harvest credentials without the holder\'s knowledge.',
    countermeasure: 'Verifier authentication + origin binding',
    mechanism: 'The verifier must present a valid certificate or attestation (mDoc reader auth cert, OID4VP signed request, or DC-API origin binding) so the wallet can tell the user who is asking. What happens on failure is policy: an EUDI Wallet must warn the user, and may block the request or let the user decide.',
  },
];

// ─── Mechanisms ───────────────────────────────────────────────────────────────

export const mechanisms = [
  {
    id: 'signature',
    name: 'Digital Signatures (COSE / JWS)',
    explanation: 'In mDoc, the issuer signs using COSE_Sign1 (CBOR Object Signing) over the Mobile Security Object. In SD-JWT VC, the issuer signs using JWS (JSON Web Signature). In W3C VC, a Data Integrity proof or JOSE/COSE is used. In all of them the signature covers the content directly or through digests, so any modification is detected.',
    threatsМitigated: ['forgery', 'tamper'],
    protocolVariation: {
      mdoc: 'COSE_Sign1 over the MSO — ECDSA or EdDSA. The MSO contains a salted digest of each data element (SHA-256, SHA-384 or SHA-512).',
      eudi: 'COSE_Sign1 for mDoc; compact JWS for SD-JWT VC. Both in the same ecosystem.',
      apple: 'COSE_Sign1 for mDoc credentials. HPKE encrypts online and in-app responses (separate from signing).',
      sdjwt: 'Compact JWS: base64url(header).base64url(payload).base64url(signature). ES256 or EdDSA.',
      w3cvc: 'Data Integrity proof (ecdsa-rdfc-2019 / eddsa-rdfc-2022) or JOSE/COSE (e.g. ES256).',
    },
  },
  {
    id: 'nonce',
    name: 'Nonces and Replay Prevention',
    explanation: 'Online presentation requests include a nonce — a cryptographically random, single-use value that the wallet signs into its response. ISO 18013-5 proximity has no request nonce: freshness comes from the ephemeral keys of both devices. Either way, a replayed response does not match the new session and is rejected.',
    threatsМitigated: ['replay'],
    protocolVariation: {
      mdoc: 'Proximity: no nonce. The SessionTranscript contains the device engagement and the reader\'s ephemeral key, and DeviceAuthentication covers it. Online (OID4VP or 18013-7), a nonce goes into the handover part of the SessionTranscript.',
      eudi: 'OID4VP nonce parameter (online). ISO 18013-5 SessionTranscript (proximity).',
      apple: 'Nonce in the DC-API or PassKit request, bound into the SessionTranscript. Proximity uses the ISO 18013-5 session.',
      sdjwt: 'OID4VP nonce in the authorization request. KB-JWT must include nonce, aud, iat and sd_hash.',
      w3cvc: 'The OID4VP nonce becomes the challenge field of the VP proof, and the verifier\'s client_id its domain.',
    },
  },
  {
    id: 'devbind',
    name: 'Device Binding',
    explanation: 'The credential\'s private key is generated inside secure hardware that is designed not to export it. Malware on the phone might ask the hardware to sign, but should not be able to take the key away. Every presentation requires a fresh signature, so copying the credential file to another device is not enough.',
    threatsМitigated: ['cloning'],
    protocolVariation: {
      mdoc: 'DeviceKey in the MSO (public key). DeviceAuthentication is a signature (or a MAC) made with the matching private key.',
      eudi: 'PID keys must live in a WSCD assessed at assurance level high: a remote HSM, an external smart card, an embedded SE or eSIM, or a native component. Other attestations may use a keystore. A Key Attestation tells the issuer which one.',
      apple: 'Secure Enclave: a subsystem isolated from the main processor, so the OS uses keys without reading them.',
      sdjwt: 'cnf claim in the SD-JWT VC holds the JWK of the device public key. KB-JWT proves possession.',
      w3cvc: 'The holder signs the VP with a key it controls, often through a DID. The data model does not require hardware protection.',
    },
  },
  {
    id: 'seldisclosure',
    name: 'Selective Disclosure',
    explanation: 'Credential formats allow sharing only selected fields while keeping others private. The signature over the full credential remains valid even when only a subset is shown — the verifier can confirm what was disclosed without seeing what was withheld.',
    threatsМitigated: ['overcollect', 'tracking'],
    protocolVariation: {
      mdoc: 'Per-element hashing in the MSO. Each claim is individually hashed. The wallet sends the selected elements, each with its random salt, plus the signed MSO. The verifier hashes each element and confirms it matches the MSO digest.',
      eudi: 'mDoc per-element hashing + SD-JWT Disclosures. Wallets must support both. Zero-knowledge proofs are under discussion; none has been selected.',
      apple: 'mDoc per-element hashing. Approval screen shows each requested field individually.',
      sdjwt: 'The _sd array holds digests of Disclosures. Each Disclosure is a base64url-encoded [salt, claim name, value] array, and the digest is taken over that encoded string. Wallet sends JWT + only needed Disclosures. Verifier verifies each Disclosure hash matches.',
      w3cvc: 'ecdsa-sd-2023 (Recommendation) and bbs-2023 (still a Candidate Recommendation) enable selective disclosure; BBS proofs are also unlinkable. Other proofs require full disclosure.',
    },
  },
  {
    id: 'trustchain',
    name: 'Trust Chain Validation',
    explanation: 'The verifier starts from something it already trusts: an IACA root, a trusted list entry, or an issuer\'s HTTPS or DID key. The certificate that signed the credential must trace back to it. In ISO mDoc the IACA root signs the Document Signer Certificate (DSC) directly.',
    threatsМitigated: ['forgery', 'unauthorized'],
    protocolVariation: {
      mdoc: 'IACA Root → DSC, carried in the IssuerAuth x5chain (COSE unprotected header). Validates offline if the reader already has the root.',
      eudi: 'X.509 chain up to a trust anchor in a Trusted List (ETSI TS 119 612) or a List of Trusted Entities (ETSI TS 119 602). Both mDoc (COSE x5chain) and SD-JWT (x5c header).',
      apple: 'Each state operates its own IACA root. Verifiers collect the roots they accept, one by one or through a signed list (VICAL) such as the one AAMVA runs.',
      sdjwt: 'HTTPS /.well-known/jwt-vc-issuer metadata (JWK Set), or an x5c header cert chain. The HAIP profile, used by EUDI, relies on x5c.',
      w3cvc: 'With DIDs, the DID document lists the verification key and resolution replaces the cert chain walk. How to decide which DIDs to trust is left to the ecosystem.',
    },
  },
  {
    id: 'verifierauth',
    name: 'Verifier Authentication',
    explanation: 'Before sharing any data, the wallet validates the verifier\'s identity. In mDoc, the verifier includes a Reader Authentication certificate (COSE_Sign1 over the SessionTranscript). In OID4VP, the verifier signs its request, for example with the key of an X.509 certificate. DC-API additionally provides origin binding, which shows where a request came from but not whether that party is trustworthy.',
    threatsМitigated: ['mitm', 'unauthorized'],
    protocolVariation: {
      mdoc: 'ReaderAuth: COSE_Sign1 over the SessionTranscript and the requested items. Wallet validates the reader cert chain. Optional in ISO 18013-5; ecosystems can require it.',
      eudi: 'Relying parties register nationally and get an access certificate (who they are) and a registration certificate (what they said they would ask for). Used in proximity (ReaderAuth) and online (OID4VP with x509_hash).',
      apple: 'Apple Wallet requires a signed ReaderAuth with a certificate obtained through Apple Business Connect for web requests, in addition to DC-API origin binding.',
      sdjwt: 'OID4VP signed authorization request (JAR). Verifier identified by a client identifier prefix such as x509_hash (required by HAIP), x509_san_dns or decentralized_identifier.',
      w3cvc: 'OID4VP signed request. Optional verifier DID presentation. DC-API origin binding where supported.',
    },
  },
  {
    id: 'sessionenc',
    name: 'Session Encryption (Proximity)',
    explanation: 'In face-to-face verification (ISO 18013-5), both devices perform ECDH key exchange using ephemeral keys. This creates per-session AES-256-GCM keys. Every session has unique keys, so eavesdropping over BLE or NFC yields only ciphertext.',
    threatsМitigated: ['mitm'],
    protocolVariation: {
      mdoc: 'ECDH with ephemeral keys → session keys for AES-256-GCM. Engagement via QR code or NFC tap.',
      eudi: 'Proximity follows ISO 18013-5, with the same ECDH session encryption. ISO 18013-7 covers online presentation, not proximity.',
      apple: 'In person: the ISO 18013-5 session encryption. HPKE (RFC 9180) is used for in-app (PassKit) and web (ISO 18013-7 Annex C) requests, not for proximity.',
      sdjwt: 'Not applicable — SD-JWT VC optimised for online HTTPS, not proximity.',
      w3cvc: 'Not applicable — W3C VC typically used online. Proximity not standardised.',
    },
  },
  {
    id: 'revocation',
    name: 'Revocation (Status Lists)',
    explanation: 'Issuers publish a compressed bitstring. Each credential maps to a bit position. Bit=0: valid; Bit=1: revoked. Verifiers download the entire list, so the issuer does not learn which credential was checked. Two similar standards exist: Token Status List (IETF) and Bitstring Status List (W3C). Alternative: short-lived credentials that expire quickly and don\'t need revocation.',
    threatsМitigated: ['tracking'],
    protocolVariation: {
      mdoc: 'The 2021 edition defines no MSO revocation, so issuers rely on short validity. The second edition (in preparation) adds status lists and identifier lists. CRL/OCSP covers the certificates.',
      eudi: 'Either valid for 24 hours or less, or revocable through an Attestation Status List (IETF Token Status List). mDoc may also use an identifier list. The W3C Bitstring list is not the EUDI mechanism.',
      apple: 'Apple does not document a public revocation mechanism. Verifiers check the MSO validity dates and the issuer certificates.',
      sdjwt: 'Token Status List (IETF, approved and in the RFC Editor queue as of December 2026). The status claim contains status_list with a uri and an idx.',
      w3cvc: 'Bitstring Status List v1.0 (W3C Recommendation, May 2025). credentialStatus.statusListCredential URI + statusListIndex.',
    },
  },
  {
    id: 'pop',
    name: 'Proof of Possession',
    explanation: 'During issuance, the wallet proves it controls the device key that will be embedded in the credential. The wallet signs a server-provided nonce/challenge with its device private key. The issuer verifies this proof, then embeds the wallet\'s public key in the credential — binding it to that device from day one.',
    threatsМitigated: ['cloning'],
    protocolVariation: {
      mdoc: 'With OID4VCI, a JWT key proof: the wallet signs the issuer\'s c_nonce with its device key. DeviceKey embedded in the MSO.',
      eudi: 'OID4VCI key proof plus a Key Attestation from the wallet provider, for both mDoc (DeviceKey in MSO) and SD-JWT VC (cnf claim).',
      apple: 'Part of Apple\'s own provisioning flow, which is not publicly specified in full.',
      sdjwt: 'OID4VCI JWT key proof. cnf JWK embedded in the issued SD-JWT VC.',
      w3cvc: 'OID4VCI key proof. The holder identifier, often a DID, goes in credentialSubject.id.',
    },
  },
];

// ─── Glossary ─────────────────────────────────────────────────────────────────

export const glossary = [
  { term: 'SSI', definition: 'Self-Sovereign Identity — a model where individuals control their own credentials without dependence on a central authority.' },
  { term: 'mDoc', definition: 'Mobile Document — ISO/IEC 18013-5 credential format. CBOR-encoded with a COSE-signed Mobile Security Object (MSO) that individually hashes each claim.' },
  { term: 'MSO', definition: 'Mobile Security Object — the core signed structure in mDoc. Contains a salted digest of each data element, the device public key and the validity dates. Signed with COSE_Sign1 by the issuer.' },
  { term: 'DSC', definition: 'Document Signer Certificate — the X.509 certificate for the issuer\'s signing key. Carried next to the MSO, in the x5chain header of IssuerAuth, for offline trust validation.' },
  { term: 'IACA', definition: 'Issuing Authority Certificate Authority — the root CA that each mDL issuing authority operates. It signs Document Signer Certificates. Signed lists of IACA roots (VICAL), such as the one AAMVA runs in North America, help verifiers collect them.' },
  { term: 'SD-JWT VC', definition: 'Selective Disclosure JSON Web Token Verifiable Credential (IETF). JWT with hash commitments for undisclosed claims; revealed via separate Disclosure strings.' },
  { term: 'W3C VC', definition: 'W3C Verifiable Credentials Data Model 2.0 — JSON-LD credential format secured with Data Integrity proofs (ECDSA, EdDSA, BBS) or JOSE/COSE.' },
  { term: 'DID', definition: 'Decentralised Identifier — a self-controlled identifier resolvable to a DID document containing public keys and service endpoints.' },
  { term: 'OpenID4VCI', definition: 'OpenID for Verifiable Credential Issuance — OAuth2-based protocol for delivering credentials from issuers to wallets.' },
  { term: 'OpenID4VP', definition: 'OpenID for Verifiable Presentations — protocol for wallets to present credentials to verifiers, using DCQL queries. Version 1.0 final (July 2025) dropped DIF Presentation Exchange.' },
  { term: 'DCQL', definition: 'Digital Credentials Query Language — JSON query language in OID4VP for specifying exactly which credential fields a verifier needs.' },
  { term: 'DC-API', definition: 'W3C Digital Credentials API — browser/OS layer exposing navigator.credentials.get() so verifiers can request credentials from wallets with origin binding.' },
  { term: 'WSCD', definition: 'Wallet Secure Cryptographic Device — EUDI term for the tamper-proof device that holds the most critical keys, such as those of the PID: a remote HSM, smart card, embedded SE or eSIM, or native phone component, assessed at assurance level high. Ordinary phone hardware is called a keystore.' },
  { term: 'TEE', definition: 'Trusted Execution Environment — ARM TrustZone or similar isolated processor area on Android devices.' },
  { term: 'Secure Enclave', definition: 'Apple\'s dedicated security processor (SEP) for cryptographic key storage, isolated from the Application Processor.' },
  { term: 'KB-JWT', definition: 'Key Binding JWT — a JWT signed by the holder\'s device key during SD-JWT presentation, proving possession and binding the nonce.' },
  { term: 'COSE', definition: 'CBOR Object Signing and Encryption — the signing format used by mDoc (COSE_Sign1), equivalent to JWS for binary CBOR data.' },
  { term: 'CBOR', definition: 'Concise Binary Object Representation — compact binary encoding used by mDoc (more efficient than JSON for mobile/IoT).' },
  { term: 'ECDH', definition: 'Elliptic Curve Diffie-Hellman — key agreement used to derive the session keys for AES-256-GCM encryption in ISO 18013-5 proximity.' },
  { term: 'HPKE', definition: 'Hybrid Public Key Encryption (RFC 9180) — encrypts mDoc responses to a website or app, as in ISO 18013-7 Annex C and Apple\'s in-app flow. Not used for proximity.' },
  { term: 'ARF', definition: 'Architecture and Reference Framework — the technical reference for the EUDI Wallet published by the European Commission. Version 3.0 dates from July 2026. The binding rules are in the implementing regulations.' },
  { term: 'PID', definition: 'Person Identification Data — the foundational government-issued identity credential in the EUDI ecosystem (name, DOB, nationality, etc.).' },
  { term: 'QEAA', definition: 'Qualified Electronic Attribute Attestation — an attestation issued by a qualified trust service provider. In the EU it has the same legal effect as a lawfully issued paper attestation.' },
  { term: 'Bitstring Status List', definition: 'Privacy-preserving revocation: each credential maps to a bit in a compressed, publicly-downloadable bitstring. 0=valid, 1=revoked. This is the W3C version; SD-JWT VC and EUDI use the IETF Token Status List.' },
  { term: 'ReaderAuth', definition: 'In ISO 18013-5, the verifier\'s COSE_Sign1 signature over the SessionTranscript and the requested items, made with its reader key — proves verifier identity to the wallet. Optional in the standard.' },
  { term: 'SessionTranscript', definition: 'In ISO 18013-5, a CBOR structure with the device engagement, the reader\'s ephemeral key and the handover — prevents replay by tying the response to this specific session.' },
  { term: 'Nonce', definition: 'A number used once — random, single-use value in online presentation requests. Wallet must sign it into the response to prevent replay attacks.' },
  { term: 'VP Token', definition: 'Verifiable Presentation Token — the package sent from wallet to verifier containing selected credential data and the device signature.' },
  { term: 'Selective Disclosure', definition: 'Revealing only chosen fields from a signed credential while the credential signature remains valid over all fields.' },
  { term: 'Device Binding', definition: 'Embedding the holder\'s WSCD-generated public key in the credential, so only the holder of that key can produce valid presentations.' },
  { term: 'Proof of Possession', definition: 'Wallet proves control of its device key during issuance — prevents credential issuance to a device the holder doesn\'t control.' },
  { term: 'ETSI Trust Lists', definition: 'signed lists of trust anchors: Trusted Lists (ETSI TS 119 612) and Lists of Trusted Entities (ETSI TS 119 602). They cover issuers, wallet providers and the authorities that certify relying parties. Individual relying parties are in national registers instead.' },
  { term: 'BBS', definition: 'BBS (Boneh-Boyen-Shacham) signature scheme enabling zero-knowledge selective disclosure — reveal any subset of claims without leaking the rest.' },
];

// ─── Protocol comparison table ────────────────────────────────────────────────

export const protocolComparison: { aspect: string; mdoc: string; eudi: string; sdjwt: string; w3cvc: string }[] = [
  {
    aspect: 'Credential Format',
    mdoc: 'mDoc (ISO 18013-5)',
    eudi: 'mDoc + SD-JWT VC',
    sdjwt: 'SD-JWT VC (IETF)',
    w3cvc: 'W3C VC 2.0 (JSON-LD)',
  },
  {
    aspect: 'Encoding',
    mdoc: 'CBOR (binary)',
    eudi: 'CBOR + JSON',
    sdjwt: 'JSON / JWT',
    w3cvc: 'JSON-LD',
  },
  {
    aspect: 'Signing',
    mdoc: 'COSE_Sign1 (ECDSA / EdDSA)',
    eudi: 'COSE / JWS',
    sdjwt: 'JWS (ES256 / EdDSA)',
    w3cvc: 'Data Integrity / JOSE-COSE',
  },
  {
    aspect: 'Selective Disclosure',
    mdoc: 'Per-element MSO hashes',
    eudi: 'MSO hashes + Disclosures',
    sdjwt: 'Hash-based Disclosures',
    w3cvc: 'ecdsa-sd-2023 / BBS',
  },
  {
    aspect: 'Issuance Protocol',
    mdoc: 'OID4VCI / Proprietary',
    eudi: 'OpenID4VCI',
    sdjwt: 'OpenID4VCI',
    w3cvc: 'OID4VCI / CHAPI',
  },
  {
    aspect: 'Presentation Protocol',
    mdoc: 'ISO 18013-5 / 18013-7 / OID4VP',
    eudi: 'ISO 18013-5 + OpenID4VP',
    sdjwt: 'OpenID4VP (+ KB-JWT)',
    w3cvc: 'OID4VP / CHAPI',
  },
  {
    aspect: 'Mediation',
    mdoc: 'BLE/NFC + DC-API',
    eudi: 'BLE/NFC + redirect + DC-API',
    sdjwt: 'HTTPS / DC-API',
    w3cvc: 'DC-API / CHAPI',
  },
  {
    aspect: 'Trust Framework',
    mdoc: 'IACA (X.509)',
    eudi: 'X.509 + Trusted Lists',
    sdjwt: '/.well-known JWK / X.509',
    w3cvc: 'DID Registry / X.509',
  },
  {
    aspect: 'Device Security',
    mdoc: 'TEE / Secure Enclave',
    eudi: 'WSCD (assurance level high)',
    sdjwt: 'TEE / Keystore',
    w3cvc: 'Keystore / Keychain',
  },
  {
    aspect: 'Revocation',
    mdoc: 'Short validity; lists in 2nd ed.',
    eudi: '≤24h validity / Token Status List',
    sdjwt: 'Token Status List (IETF)',
    w3cvc: 'Bitstring Status List v1.0',
  },
];
