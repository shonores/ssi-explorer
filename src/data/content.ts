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
    overview: 'ISO/IEC 18013-5 defines the mobile Document (mDoc) — originally designed for mobile driver\'s licences (mDL). Credentials are CBOR-encoded with a Mobile Security Object (MSO) that individually hashes each claim. Proximity transport uses BLE/NFC with ECDH session encryption. Online transport is defined by ISO 18013-7. Verifiers get the issuer\'s Document Signer Certificate (DSC) embedded in the credential for fully offline trust validation.',
  },
  eudi: {
    name: 'EUDI Wallet',
    color: '#003399',
    overview: 'The EU Digital Identity Wallet (eIDAS 2.0 / EUDI ARF) is Europe\'s pan-EU framework. It mandates both mDoc and SD-JWT VC credential formats, certified WSCD hardware (Common Criteria EAL4+), ETSI Trust Lists for governance, and OpenID4VC protocols for issuance and presentation. Covers PID (Person Identification Data) and QEAA (Qualified Electronic Attribute Attestations).',
  },
  apple: {
    name: 'Apple Wallet',
    color: '#1C1C1E',
    overview: 'Apple Wallet implements ISO 18013-5 mDoc for US mobile driver\'s licences (mDL) and select government IDs. Credentials are stored in the Secure Enclave. Online presentation uses DC-API via Safari; in-person uses ISO 18013-5 proximity with Apple\'s custom HPKE variant (replacing the standard ECDH session encryption). Cross-device flows use FIDO CTAP 2.2.',
  },
  sdjwt: {
    name: 'SD-JWT VC',
    color: '#F97316',
    overview: 'SD-JWT VC (IETF RFC 9101-based) is the web-native SSI credential format. It uses JSON, JWT, and OAuth 2.0 — familiar to every web developer. Selective disclosure works via hash commitments: sensitive claims are replaced by SHA-256 hashes in the JWT; the plaintext Disclosure strings are sent separately. Holder binding uses a cnf (confirmation) claim with a JWK. Presented via OpenID4VP with a Key Binding JWT.',
  },
  w3cvc: {
    name: 'W3C VC 2.0',
    color: '#7C3AED',
    overview: 'W3C Verifiable Credentials Data Model 2.0 (2024) is the foundational W3C standard for interoperable credentials. It uses JSON-LD for rich semantics and supports multiple proof formats: Data Integrity proofs (ecdsa-rdfc-2022, eddsa-rdfc-2022, bbs-2023 for selective disclosure) and JWT-VC. Issuers and holders are identified by DIDs. Status checking uses Bitstring Status List 2021. Presented as a Verifiable Presentation (VP) via OID4VP or CHAPI.',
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
    mechanism: 'Every presentation request contains a fresh random nonce. The wallet must sign this nonce into its response (DeviceAuthentication or KB-JWT). A replayed response has the wrong nonce for the current session — rejected immediately.',
  },
  {
    id: 'cloning',
    name: 'Credential Cloning',
    description: 'An attacker copies a credential (and its keys) to a different device, enabling multiple people to use the same credential.',
    countermeasure: 'Device binding via WSCD',
    mechanism: 'The private device key is generated and stored in tamper-resistant hardware (TEE / Secure Enclave). Hardware physically prevents key export. Every presentation requires a fresh hardware signature — impossible to replicate without the original chip.',
  },
  {
    id: 'mitm',
    name: 'Man-in-the-Middle',
    description: 'An attacker intercepts communication between holder and verifier, reading or modifying credential data.',
    countermeasure: 'Verifier authentication + transport encryption',
    mechanism: 'TLS 1.3 encrypts the transport. DC-API provides origin binding. In ISO 18013-5 proximity, ECDH key exchange creates per-session symmetric keys for AES-256-GCM encryption.',
  },
  {
    id: 'tracking',
    name: 'Tracking & Profiling',
    description: 'The issuer learns when and where credentials are used. Verifiers correlate presentations to build a holder profile.',
    countermeasure: 'Issuer unlinkability + selective disclosure + Bitstring Status List',
    mechanism: 'No phone-home: verifier validates the signature offline. The Bitstring Status List is downloaded in bulk — the issuer cannot see which credential was checked. Selective disclosure limits what verifiers receive.',
  },
  {
    id: 'overcollect',
    name: 'Over-Collection',
    description: 'A verifier requests more personal data than necessary — e.g., full date of birth when only age ≥18 is needed.',
    countermeasure: 'Selective disclosure + consent UI',
    mechanism: 'mDoc and SD-JWT support per-field disclosure. The wallet consent UI shows exactly what is requested. Age-over-18 boolean can be disclosed instead of full DOB.',
  },
  {
    id: 'unauthorized',
    name: 'Unauthorized Verification',
    description: 'A rogue app or phishing site attempts to harvest credentials without the holder\'s knowledge.',
    countermeasure: 'Verifier authentication + origin binding',
    mechanism: 'The verifier must present a valid certificate or attestation (mDoc reader auth cert, OID4VP signed request, or DC-API origin binding) before the wallet will proceed. Unregistered verifiers are rejected before any data is shown.',
  },
];

// ─── Mechanisms ───────────────────────────────────────────────────────────────

export const mechanisms = [
  {
    id: 'signature',
    name: 'Digital Signatures (COSE / JWS)',
    explanation: 'In mDoc, the issuer signs using COSE_Sign1 (CBOR Object Signing) over the Mobile Security Object. In SD-JWT VC, the issuer signs using JWS (JSON Web Signature). In W3C VC, a Data Integrity proof or JWT-VC is used. All produce a signature that covers all content — any modification invalidates it.',
    threatsМitigated: ['forgery', 'tamper'],
    protocolVariation: {
      mdoc: 'COSE_Sign1(MSO, DSC) — ECDSA P-256 or P-384. MSO contains individual SHA-256 hashes of each claim.',
      eudi: 'COSE_Sign1 for mDoc; compact JWS for SD-JWT VC. Both in the same ecosystem.',
      apple: 'COSE_Sign1 for mDoc credentials. HPKE for proximity session encryption (separate from signing).',
      sdjwt: 'Compact JWS: base64url(header).base64url(payload).base64url(signature). ES256 or EdDSA.',
      w3cvc: 'Data Integrity proof (ecdsa-rdfc-2022 / eddsa-rdfc-2022) or JWT-VC (alg: ES256K, EdDSA).',
    },
  },
  {
    id: 'nonce',
    name: 'Nonces and Replay Prevention',
    explanation: 'Every presentation request includes a nonce — a cryptographically random, single-use value. The wallet must incorporate it into its signed response. A captured and replayed response has the wrong nonce for the new session, and is rejected.',
    threatsМitigated: ['replay'],
    protocolVariation: {
      mdoc: 'Nonce in the DeviceRequest; bound into SessionTranscript. DeviceAuthentication COSE_Sign1 covers the full SessionTranscript.',
      eudi: 'OID4VP nonce parameter (online). ISO 18013-5 SessionTranscript (proximity).',
      apple: 'Nonce in DC-API request. Custom SessionTranscript for NFC/BLE proximity.',
      sdjwt: 'OID4VP nonce in the authorization request. KB-JWT includes nonce (or aud) + iat for freshness.',
      w3cvc: 'challenge parameter in OID4VP or DIF PE request. Included in the VP proof\'s challenge field.',
    },
  },
  {
    id: 'devbind',
    name: 'Device Binding',
    explanation: 'The credential\'s private key is generated inside tamper-resistant hardware (WSCD). This hardware prevents key export. Even a full OS compromise cannot extract the key. Every presentation requires a fresh hardware signature — impossible to clone to another device.',
    threatsМitigated: ['cloning'],
    protocolVariation: {
      mdoc: 'DeviceKey in the MSO (public key). DeviceAuthentication COSE_Sign1 signed by the WSCD-protected private key.',
      eudi: 'CC EAL4+ certified WSCD. Can be local TEE/SE or a remote cloud HSM with WIA (Wallet Instance Attestation).',
      apple: 'Dedicated Secure Enclave Processor. Separate from the Application Processor — inaccessible to the OS.',
      sdjwt: 'cnf claim in the SD-JWT VC holds the JWK of the device public key. KB-JWT proves possession.',
      w3cvc: 'Holder DID controls a key pair. VP signed with holder\'s private key. Android Keystore / iOS Keychain recommended.',
    },
  },
  {
    id: 'seldisclosure',
    name: 'Selective Disclosure',
    explanation: 'Credential formats allow sharing only selected fields while keeping others private. The signature over the full credential remains valid even when only a subset is shown — the verifier can confirm what was disclosed without seeing what was withheld.',
    threatsМitigated: ['overcollect', 'tracking'],
    protocolVariation: {
      mdoc: 'Per-element hashing in the MSO. Each claim is individually hashed. Presenter sends selected elements + their digests. Verifier hashes each element and confirms it matches the MSO digest.',
      eudi: 'mDoc per-element hashing + SD-JWT hash-based Disclosures. Both required per ARF.',
      apple: 'mDoc per-element hashing. Consent UI shows each requested field individually.',
      sdjwt: '_sd claims in JWT contain SHA-256(salt + claim_name + value). Wallet sends JWT + only needed Disclosures. Verifier verifies each Disclosure hash matches.',
      w3cvc: 'BBS+ Data Integrity proof (bbs-2023) enables zero-knowledge selective disclosure. Standard LD proofs require full disclosure.',
    },
  },
  {
    id: 'trustchain',
    name: 'Trust Chain Validation',
    explanation: 'The verifier trusts a Root CA (IACA, ETSI, or JWK endpoint). The issuer\'s Document Signer Certificate (DSC) traces back to that root via intermediate CAs. The verifier walks the chain to confirm the credential came from a legitimate issuer.',
    threatsМitigated: ['forgery', 'unauthorized'],
    protocolVariation: {
      mdoc: 'IACA Root → Sub-CA → DSC embedded in IssuerAuth (COSE unprotected header). Fully offline validation.',
      eudi: 'X.509 chain + ETSI TS 119 612 Trust Lists. Both mDoc (COSE x5chain) and SD-JWT (x5c header).',
      apple: 'AAMVA IACA hierarchy. Apple validates DSC before provisioning credential into Wallet.',
      sdjwt: 'HTTPS /.well-known/jwt-vc-issuer (JWK Set). Optional x5c header cert chain. DID also supported.',
      w3cvc: 'DID document contains verification method (JWK or X.509). DID resolution replaces cert chain walk.',
    },
  },
  {
    id: 'verifierauth',
    name: 'Verifier Authentication',
    explanation: 'Before sharing any data, the wallet validates the verifier\'s identity. In mDoc, the verifier includes a Reader Authentication certificate (COSE_Sign1 over the SessionTranscript). In OID4VP, the verifier signs its request with an X.509 certificate or JWK. DC-API additionally provides origin binding.',
    threatsМitigated: ['mitm', 'unauthorized'],
    protocolVariation: {
      mdoc: 'ReaderAuth: COSE_Sign1(ReaderKey, SessionTranscript). Wallet validates reader cert chain. Mandatory in some jurisdictions.',
      eudi: 'Verifier attestation JWT from EUDI Trust Framework. Registered verifiers only.',
      apple: 'DC-API origin binding (online). Proximity: X.509 reader certificate in session establishment.',
      sdjwt: 'OID4VP signed authorization request (JAR). Verifier identified by x509_san_dns or DID.',
      w3cvc: 'OID4VP signed request. Optional verifier DID presentation. DC-API origin binding where supported.',
    },
  },
  {
    id: 'sessionenc',
    name: 'Session Encryption (Proximity)',
    explanation: 'In face-to-face verification (ISO 18013-5), both devices perform ECDH key exchange using ephemeral keys. This creates per-session AES-256-GCM keys. Every session has unique keys, so eavesdropping over BLE or NFC yields only ciphertext.',
    threatsМitigated: ['mitm'],
    protocolVariation: {
      mdoc: 'Standard ECDH with ephemeral keys → SessionKeys for AES-256-GCM. Engagement via QR code or NFC tap.',
      eudi: 'ISO 18013-7 Annex B proximity uses standard ECDH session encryption.',
      apple: 'Custom HPKE (Hybrid Public Key Encryption) — Apple\'s proprietary variant replacing the standard session encryption.',
      sdjwt: 'Not applicable — SD-JWT VC optimised for online HTTPS, not proximity.',
      w3cvc: 'Not applicable — W3C VC typically used online. Proximity not standardised.',
    },
  },
  {
    id: 'revocation',
    name: 'Revocation (Bitstring Status List)',
    explanation: 'Issuers publish a compressed bitstring. Each credential maps to a bit position. Bit=0: valid; Bit=1: revoked. Verifiers download the entire list locally — the issuer cannot track which credential was checked. Alternative: short-lived credentials that expire quickly and don\'t need revocation.',
    threatsМitigated: ['tracking'],
    protocolVariation: {
      mdoc: 'Short-lived MSOs (e.g., 24h expiry) preferred in practice. DSC OCSP/CRL for certificate revocation.',
      eudi: 'Bitstring Status List (W3C) mandated by EUDI ARF. credentialStatus claim in credentials.',
      apple: 'Short-lived MSO refresh (daily). IACA-managed endpoint for certificate revocation.',
      sdjwt: 'Status List JWT (IETF draft). status_list claim in the SD-JWT VC.',
      w3cvc: 'Bitstring Status List 2021 (W3C). credentialStatus.statusListCredential URI + statusListIndex.',
    },
  },
  {
    id: 'pop',
    name: 'Proof of Possession',
    explanation: 'During issuance, the wallet proves it controls the device key that will be embedded in the credential. The wallet signs a server-provided nonce/challenge with its device private key. The issuer verifies this proof, then embeds the wallet\'s public key in the credential — binding it to that device from day one.',
    threatsМitigated: ['cloning'],
    protocolVariation: {
      mdoc: 'OID4VCI JWT key proof: wallet signs the c_nonce from the issuer with its device key. DeviceKey embedded in the MSO.',
      eudi: 'OID4VCI key proof for both mDoc (DeviceKey in MSO) and SD-JWT VC (cnf claim).',
      apple: 'Proprietary Proof of Possession in Apple\'s closed issuance flow.',
      sdjwt: 'OID4VCI JWT key proof. cnf JWK embedded in the issued SD-JWT VC.',
      w3cvc: 'OID4VCI key proof or DIDComm-based proof. Holder DID or key in the VC credentialSubject.',
    },
  },
];

// ─── Glossary ─────────────────────────────────────────────────────────────────

export const glossary = [
  { term: 'SSI', definition: 'Self-Sovereign Identity — a model where individuals control their own credentials without dependence on a central authority.' },
  { term: 'mDoc', definition: 'Mobile Document — ISO/IEC 18013-5 credential format. CBOR-encoded with a COSE-signed Mobile Security Object (MSO) that individually hashes each claim.' },
  { term: 'MSO', definition: 'Mobile Security Object — the core signed structure in mDoc. Contains individual SHA-256 hashes of each claim. Signed with COSE_Sign1 by the issuer.' },
  { term: 'DSC', definition: 'Document Signer Certificate — the X.509 certificate for the issuer\'s signing key. Embedded in the MSO for offline trust validation.' },
  { term: 'IACA', definition: 'Issuing Authority Certificate Authority — the trust hierarchy for mDoc / mDL. National authorities register their root CA with the IACA framework (AAMVA in the US).' },
  { term: 'SD-JWT VC', definition: 'Selective Disclosure JSON Web Token Verifiable Credential (IETF). JWT with hash commitments for undisclosed claims; revealed via separate Disclosure strings.' },
  { term: 'W3C VC', definition: 'W3C Verifiable Credentials Data Model 2.0 — JSON-LD credential format with Data Integrity proofs (ecdsa, eddsa, bbs+) or JWT-VC encoding.' },
  { term: 'DID', definition: 'Decentralised Identifier — a self-controlled identifier resolvable to a DID document containing public keys and service endpoints.' },
  { term: 'OpenID4VCI', definition: 'OpenID for Verifiable Credential Issuance — OAuth2-based protocol for delivering credentials from issuers to wallets.' },
  { term: 'OpenID4VP', definition: 'OpenID for Verifiable Presentations — protocol for wallets to present credentials to verifiers, using DCQL or DIF PE queries.' },
  { term: 'DCQL', definition: 'Digital Credentials Query Language — JSON query language in OID4VP for specifying exactly which credential fields a verifier needs.' },
  { term: 'DC-API', definition: 'W3C Digital Credentials API — browser/OS layer exposing navigator.credentials.get() so verifiers can request credentials from wallets with origin binding.' },
  { term: 'WSCD', definition: 'Wallet Secure Cryptographic Device — tamper-resistant hardware (TEE, Secure Enclave, SE, or remote HSM) for private key storage.' },
  { term: 'TEE', definition: 'Trusted Execution Environment — ARM TrustZone or similar isolated processor area on Android devices.' },
  { term: 'Secure Enclave', definition: 'Apple\'s dedicated security processor (SEP) for cryptographic key storage, isolated from the Application Processor.' },
  { term: 'KB-JWT', definition: 'Key Binding JWT — a JWT signed by the holder\'s device key during SD-JWT presentation, proving possession and binding the nonce.' },
  { term: 'COSE', definition: 'CBOR Object Signing and Encryption — the signing format used by mDoc (COSE_Sign1), equivalent to JWS for binary CBOR data.' },
  { term: 'CBOR', definition: 'Concise Binary Object Representation — compact binary encoding used by mDoc (more efficient than JSON for mobile/IoT).' },
  { term: 'ECDH', definition: 'Elliptic Curve Diffie-Hellman — key exchange producing shared session keys for AES-256-GCM encryption in ISO 18013-5 proximity.' },
  { term: 'HPKE', definition: 'Hybrid Public Key Encryption — Apple\'s alternative to standard ECDH session encryption in its proximity mDoc flow.' },
  { term: 'ARF', definition: 'Architecture Reference Framework — the EUDI Wallet technical specification published by the European Commission.' },
  { term: 'PID', definition: 'Person Identification Data — the foundational government-issued identity credential in the EUDI ecosystem (name, DOB, nationality, etc.).' },
  { term: 'QEAA', definition: 'Qualified Electronic Attribute Attestation — highest-trust credential type in EUDI, legally equivalent to a physical document.' },
  { term: 'Bitstring Status List', definition: 'Privacy-preserving revocation: each credential maps to a bit in a compressed, publicly-downloadable bitstring. 0=valid, 1=revoked.' },
  { term: 'ReaderAuth', definition: 'In ISO 18013-5, the verifier\'s COSE_Sign1 signature over the SessionTranscript using its reader certificate — proves verifier identity to the wallet.' },
  { term: 'SessionTranscript', definition: 'In ISO 18013-5, a CBOR structure that binds both the reader\'s and device\'s engagement data — prevents replay by tying the response to this specific session.' },
  { term: 'Nonce', definition: 'A number used once — random, single-use value in presentation requests. Wallet must sign it into the response to prevent replay attacks.' },
  { term: 'VP Token', definition: 'Verifiable Presentation Token — the package sent from wallet to verifier containing selected credential data and the device signature.' },
  { term: 'Selective Disclosure', definition: 'Revealing only chosen fields from a signed credential while the credential signature remains valid over all fields.' },
  { term: 'Device Binding', definition: 'Embedding the holder\'s WSCD-generated public key in the credential, so only the original device can produce valid presentations.' },
  { term: 'Proof of Possession', definition: 'Wallet proves control of its device key during issuance — prevents credential issuance to a device the holder doesn\'t control.' },
  { term: 'ETSI Trust Lists', definition: 'EU member state registries (ETSI TS 119 612) of certified issuers and verifiers for the EUDI Wallet ecosystem.' },
  { term: 'BBS+', definition: 'BBS+ (Boneh-Boyen-Shacham) signature scheme enabling zero-knowledge selective disclosure — reveal any subset of claims without leaking the rest.' },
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
    mdoc: 'COSE_Sign1 (ECDSA)',
    eudi: 'COSE / JWS',
    sdjwt: 'JWS (ES256 / EdDSA)',
    w3cvc: 'Data Integrity / JWT-VC',
  },
  {
    aspect: 'Selective Disclosure',
    mdoc: 'Per-element MSO hashes',
    eudi: 'MSO hashes + Disclosures',
    sdjwt: 'Hash-based Disclosures',
    w3cvc: 'BBS+ / full disclosure',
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
    mdoc: 'OID4VP / ISO 18013-7',
    eudi: 'OpenID4VP',
    sdjwt: 'OpenID4VP (+ KB-JWT)',
    w3cvc: 'OID4VP / CHAPI / DIF PE',
  },
  {
    aspect: 'Mediation',
    mdoc: 'BLE/NFC + DC-API',
    eudi: 'OID4VP + DC-API',
    sdjwt: 'HTTPS / DC-API',
    w3cvc: 'DC-API / CHAPI',
  },
  {
    aspect: 'Trust Framework',
    mdoc: 'IACA (X.509)',
    eudi: 'X.509 + ETSI Trust Lists',
    sdjwt: '/.well-known JWK / X.509',
    w3cvc: 'DID Registry / X.509',
  },
  {
    aspect: 'Device Security',
    mdoc: 'TEE / Secure Enclave',
    eudi: 'WSCD (CC EAL4+)',
    sdjwt: 'TEE / Keystore',
    w3cvc: 'Keystore / Keychain',
  },
  {
    aspect: 'Revocation',
    mdoc: 'Short-lived MSO / OCSP',
    eudi: 'Bitstring Status List',
    sdjwt: 'Status List JWT',
    w3cvc: 'Bitstring Status List 2021',
  },
];
