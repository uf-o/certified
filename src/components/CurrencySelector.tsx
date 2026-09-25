import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext.js';
import { Coins, ChevronDown, Check } from 'lucide-react';

export const CURRENCY_OPTIONS = [
  { code: 'AFN', symbol: 'AFN', label: 'Afghani', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'ZAR', symbol: 'R', label: 'Rand', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'ALL', symbol: 'ALL', label: 'Lek', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'DZD', symbol: 'DZD', label: 'Dinar algérien', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'EUR', symbol: '€', label: 'Euro', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'AOA', symbol: 'AOA', label: 'Kwanza', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'XCD', symbol: 'EC$', label: 'Dollar des Caraïbes orientales', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'SAR', symbol: '﷼', label: 'Riyal saoudien', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'ARS', symbol: 'ARS', label: 'Peso argentin', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'AMD', symbol: 'AMD', label: 'Dram arménien', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'AUD', symbol: 'A$', label: 'Dollar australien', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'AZN', symbol: 'AZN', label: 'Manat azerbaïdjanais', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'BSD', symbol: 'BSD', label: 'Dollar bahaméen', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'BHD', symbol: 'د.ب', label: 'Dinar bahreïni', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'BDT', symbol: '৳', label: 'Taka', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'BBD', symbol: 'BBD', label: 'Dollar de la Barbade', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'BZD', symbol: 'BZD', label: 'Dollar de Belize', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'XOF', symbol: 'CFA', label: 'Franc CFA BCEAO', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'BTN', symbol: 'BTN', label: 'Ngultrum', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'BYN', symbol: 'BYN', label: 'Rouble biélorusse', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'MMK', symbol: 'MMK', label: 'Kyat', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'BOB', symbol: 'BOB', label: 'Boliviano', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'BAM', symbol: 'BAM', label: 'Mark convertible', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'BWP', symbol: 'BWP', label: 'Pula', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'BRL', symbol: 'R$', label: 'Réal brésilien', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'BND', symbol: 'BND', label: 'Dollar de Brunei', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'BGN', symbol: 'BGN', label: 'Lev bulgare', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'BIF', symbol: 'BIF', label: 'Franc burundais', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'KHR', symbol: 'KHR', label: 'Riel', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'XAF', symbol: 'FCFA', label: 'Franc CFA BEAC', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'CAD', symbol: 'CA$', label: 'Dollar canadien', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'CVE', symbol: 'CVE', label: 'Escudo du Cap-Vert', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'CLP', symbol: 'CLP', label: 'Peso chilien', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'CNY', symbol: '¥', label: 'Yuan renminbi', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'KMF', symbol: 'KMF', label: 'Franc comorien', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'CDF', symbol: 'CDF', label: 'Franc congolais', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'KPW', symbol: 'KPW', label: 'Won nord-coréen', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'KRW', symbol: '₩', label: 'Won sud-coréen', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'CRC', symbol: 'CRC', label: 'Colón costaricien', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'CUP', symbol: 'CUP', label: 'Peso cubain', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'DKK', symbol: 'DKK', label: 'Couronne danoise', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'DJF', symbol: 'DJF', label: 'Franc de Djibouti', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'EGP', symbol: 'EGP', label: 'Livre égyptienne', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'AED', symbol: 'د.إ', label: 'Dirham des Émirats', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'USD', symbol: '$', label: 'Dollar américain', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'ERN', symbol: 'ERN', label: 'Nakfa', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'ETB', symbol: 'ETB', label: 'Birr éthiopien', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'FJD', symbol: 'FJD', label: 'Dollar des Fidji', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'GMD', symbol: 'GMD', label: 'Dalasi', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'GEL', symbol: '₾', label: 'Lari', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'GHS', symbol: 'GH₵', label: 'Cedi ghanéen', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'SZL', symbol: 'SZL', label: 'Lilangeni', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'GTQ', symbol: 'GTQ', label: 'Quetzal', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'GNF', symbol: 'GNF', label: 'Franc guinéen', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'GYD', symbol: 'GYD', label: 'Dollar du Guyana', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'HTG', symbol: 'HTG', label: 'Gourde', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'HNL', symbol: 'HNL', label: 'Lempira', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'HUF', symbol: 'HUF', label: 'Forint hongrois', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'INR', symbol: '₹', label: 'Roupie indienne', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'IDR', symbol: 'Rp', label: 'Roupie indonésienne', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'IQD', symbol: 'IQD', label: 'Dinar irakien', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'IRR', symbol: 'IRR', label: 'Rial iranien', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'ISK', symbol: 'ISK', label: 'Couronne islandaise', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'ILS', symbol: '₪', label: 'Nouveau shekel israélien', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'JMD', symbol: 'JMD', label: 'Dollar jamaïcain', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'JPY', symbol: '¥', label: 'Yen', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'JOD', symbol: 'د.ا', label: 'Dinar jordanien', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'KZT', symbol: '₸', label: 'Tenge', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'KES', symbol: 'KSh', label: 'Shilling kényan', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'KGS', symbol: 'KGS', label: 'Som', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'KWD', symbol: 'د.ك', label: 'Dinar koweïtien', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'LAK', symbol: 'LAK', label: 'Kip', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'LSL', symbol: 'LSL', label: 'Loti', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'CHF', symbol: 'CHF', label: 'Franc suisse', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'LBP', symbol: 'LBP', label: 'Livre libanaise', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'LRD', symbol: 'LRD', label: 'Dollar libérien', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'LYD', symbol: 'LYD', label: 'Dinar libyen', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'MKD', symbol: 'MKD', label: 'Denar', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'MGA', symbol: 'MGA', label: 'Ariary', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'MYR', symbol: 'RM', label: 'Ringgit', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'MWK', symbol: 'MWK', label: 'Kwacha malawien', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'MVR', symbol: 'MVR', label: 'Rufiyaa', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'MAD', symbol: 'د.م.', label: 'Dirham marocain', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'MUR', symbol: 'MUR', label: 'Roupie mauricienne', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'MRU', symbol: 'MRU', label: 'Ouguiya', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'MXN', symbol: 'Mex$', label: 'Peso mexicain', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'MDL', symbol: 'MDL', label: 'Leu moldave', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'MNT', symbol: '₮', label: 'Tugrik', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'MZN', symbol: 'MZN', label: 'Metical', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'NAD', symbol: 'NAD', label: 'Dollar namibien', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'NPR', symbol: 'रू', label: 'Roupie népalaise', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'NIO', symbol: 'NIO', label: 'Córdoba oro', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'NGN', symbol: '₦', label: 'Naira', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'NOK', symbol: 'NOK', label: 'Couronne norvégienne', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'NZD', symbol: 'NZ$', label: 'Dollar néo-zélandais', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'OMR', symbol: '﷼', label: 'Rial omanais', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'UGX', symbol: 'UGX', label: 'Shilling ougandais', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'UZS', symbol: 'UZS', label: 'Sum ouzbek', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'PKR', symbol: '₨', label: 'Roupie pakistanaise', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'PAB', symbol: 'PAB', label: 'Balboa', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'PGK', symbol: 'PGK', label: 'Kina', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'PYG', symbol: 'PYG', label: 'Guaraní', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'PEN', symbol: 'PEN', label: 'Sol', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'PHP', symbol: '₱', label: 'Peso philippin', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'PLN', symbol: 'zł', label: 'Zloty', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'QAR', symbol: '﷼', label: 'Riyal du Qatar', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'RON', symbol: 'RON', label: 'Leu roumain', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'GBP', symbol: '£', label: 'Livre sterling', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'RUB', symbol: '₽', label: 'Rouble russe', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'RWF', symbol: 'RWF', label: 'Franc rwandais', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'SBD', symbol: 'SBD', label: 'Dollar des îles Salomon', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'WST', symbol: 'WST', label: 'Tala', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'STN', symbol: 'STN', label: 'Dobra', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'RSD', symbol: 'RSD', label: 'Dinar serbe', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'SCR', symbol: 'SCR', label: 'Roupie des Seychelles', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'SLE', symbol: 'SLE', label: 'Leone', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'SGD', symbol: 'S$', label: 'Dollar de Singapour', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'SOS', symbol: 'SOS', label: 'Shilling somalien', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'SDG', symbol: 'SDG', label: 'Livre soudanaise', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'SSP', symbol: 'SSP', label: 'Livre sud-soudanaise', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'LKR', symbol: 'Rs', label: 'Roupie sri-lankaise', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'SEK', symbol: 'SEK', label: 'Couronne suédoise', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'SRD', symbol: 'SRD', label: 'Dollar du Suriname', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'SYP', symbol: 'SYP', label: 'Livre syrienne', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'TJS', symbol: 'TJS', label: 'Somoni', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'TWD', symbol: 'TWD', label: 'Nouveau dollar de Taïwan', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'TZS', symbol: 'TZS', label: 'Shilling tanzanien', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'CZK', symbol: 'CZK', label: 'Couronne tchèque', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'THB', symbol: '฿', label: 'Baht', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'TOP', symbol: 'TOP', label: 'Pa\'anga', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'TTD', symbol: 'TTD', label: 'Dollar de Trinité-et-Tobago', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'TND', symbol: 'TND', label: 'Dinar tunisien', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'TMT', symbol: 'TMT', label: 'Manat turkmène', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'TRY', symbol: '₺', label: 'Livre turque', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'UAH', symbol: '₴', label: 'Hryvnia', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'UYU', symbol: 'UYU', label: 'Peso uruguayen', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'VUV', symbol: 'VUV', label: 'Vatu', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'VES', symbol: 'VES', label: 'Bolívar soberano', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'VND', symbol: '₫', label: 'Dông', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'YER', symbol: 'YER', label: 'Rial yéménite', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'ZMW', symbol: 'ZMW', label: 'Kwacha zambien', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'ZWG', symbol: 'ZWG', label: 'Or du Zimbabwe', flag: '🌐', rateLabel: 'Taux de référence USD' },
  { code: 'FCFA', symbol: 'FCFA', label: 'Franc CFA (alias)', flag: '🌍', rateLabel: 'Alias XAF/XOF' },
  { code: 'CTR', symbol: 'CTR', label: 'Points Natifs', flag: '⚡', rateLabel: '1 CTR = 1 000 XAF' }
];

export const CurrencySelector: React.FC<{ className?: string; variant?: 'pill' | 'compact' | 'full' }> = ({
  className = '',
  variant = 'compact'
}) => {
  const { displayCurrency, setDisplayCurrency, language } = useApp() as any;
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const isFr = language === 'fr';

  const currentOption = CURRENCY_OPTIONS.find(c => c.code === displayCurrency) || CURRENCY_OPTIONS[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div
      ref={dropdownRef}
      id="currency-selector-control"
      className={`relative inline-block font-mono text-[11px] ${className}`}
    >
      <button
        type="button"
        id="btn-currency-selector-toggle"
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center space-x-1.5 bg-[#F1F5F9] hover:bg-[#E2E8F0] border border-[#CBD5E1] hover:border-[#2563EB] px-2 py-1 transition-all cursor-pointer text-[#0F172A] font-bold"
        title={isFr ? `Devise active : ${currentOption.label} (${currentOption.code}). Cliquez pour changer.` : `Active currency: ${currentOption.label} (${currentOption.code}). Click to switch.`}
      >
        <Coins className="w-3.5 h-3.5 text-[#2563EB]" />
        <span className="font-black text-[10px] tracking-wider text-[#2563EB]">{currentOption.code}</span>
        <span className="text-[10px] text-[#64748B]">({currentOption.symbol})</span>
        <ChevronDown className={`w-3 h-3 text-[#64748B] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div
          id="currency-selector-dropdown"
          className="absolute right-0 mt-1 w-56 bg-white border border-[#CBD5E1] shadow-lg z-50 py-1 divide-y divide-[#F1F5F9] animate-in fade-in zoom-in-95 duration-100"
        >
          <div className="px-3 py-1.5 bg-[#F8FAFC] text-[9px] font-black uppercase tracking-wider text-[#64748B]">
            {isFr ? "Sélectionner la Devise d'Affichage" : "Select Display Currency"}
          </div>

          <div className="py-1">
            {CURRENCY_OPTIONS.map(opt => {
              const isSelected = displayCurrency === opt.code;
              return (
                <button
                  key={opt.code}
                  id={`btn-select-currency-${opt.code.toLowerCase()}`}
                  onClick={() => {
                    setDisplayCurrency(opt.code);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-[#EFF6FF] transition-colors cursor-pointer ${
                    isSelected ? 'bg-[#EFF6FF] text-[#2563EB]' : 'text-[#0F172A]'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <span className="text-base leading-none">{opt.flag}</span>
                    <div>
                      <div className="flex items-center space-x-1.5">
                        <span className="font-black text-xs">{opt.code}</span>
                        <span className="text-[10px] text-[#64748B]">({opt.symbol})</span>
                      </div>
                      <div className="text-[10px] text-[#64748B] font-normal leading-tight">
                        {opt.label}
                      </div>
                    </div>
                  </div>

                  {isSelected && (
                    <Check className="w-4 h-4 text-[#2563EB] shrink-0 font-black" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="px-3 py-1.5 bg-[#F8FAFC] text-[9px] text-[#64748B] flex items-center justify-between font-bold uppercase">
            <span>{isFr ? "Frais de conversion" : "Conversion Fees"}</span>
            <span className="text-emerald-600 font-black">0% (ACID Protocol)</span>
          </div>
        </div>
      )}
    </div>
  );
};
