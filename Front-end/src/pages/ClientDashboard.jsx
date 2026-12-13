import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import DashboardLayout from '../components/DashboardLayout';
import { BarChart, DonutChart } from '../components/DashboardCharts';
import MapView from '../components/MapView';
import InterventionDetails from '../components/InterventionDetails';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import {
  INTERVENTION_STATUSES,
  get_status_label,
} from '../constants/interventions';
import {
  addInterventionNoteApi,
  createInterventionApi,
  createSiteApi,
  getActiveSecteursApi,
  getInterventionApi,
  getInterventionsApi,
  getSecteurStatistiquesApi,
  getSitesApi,
  updateSiteApi,
} from '../services/api';
import './ClientDashboard.css';

const EMPTY_LIST = [];

const CLIENT_NAV = [
  { id: 'overview', label: "Vue d'ensemble", icon: 'grid' },
  { id: 'sites', label: 'Mes sites', icon: 'pin' },
  { id: 'interventions', label: 'Interventions', icon: 'clipboard' },
  { id: 'statistiques', label: 'Statistiques', icon: 'chart' },
];

const STATUS_COLORS = {
  open: '#f97316',
  assigned: '#2563eb',
  progress: '#eab308',
  done: '#16a34a',
};

const getInterventionSiteId = (intervention) =>
  intervention.site?._id || intervention.site;

const siteHasIntervention = (interventions, siteId) =>
  interventions.some(
    (intervention) => getInterventionSiteId(intervention) === siteId,
  );

function ClientDashboard() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState('overview');

  const [editingSiteId, setEditingSiteId] = useState(null);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [secteur, setSecteur] = useState('');
  const [longitude, setLongitude] = useState('');
  const [latitude, setLatitude] = useState('');

  const [formError, setFormError] = useState('');
  const [formDetails, setFormDetails] = useState([]);
  const [successMessage, setSuccessMessage] = useState('');

  const [interventionTitle, setInterventionTitle] = useState('');
  const [interventionDescription, setInterventionDescription] = useState('');
  const [interventionSiteId, setInterventionSiteId] = useState('');
  const [interventionError, setInterventionError] = useState('');
  const [interventionSuccess, setInterventionSuccess] = useState('');

  const [statusFilter, setStatusFilter] = useState('');
  const [secteurFilter, setSecteurFilter] = useState('');
  const [selectedInterventionId, setSelectedInterventionId] = useState(null);

  const [statsStartDate, setStatsStartDate] = useState('');
  const [statsEndDate, setStatsEndDate] = useState('');

  const secteursQuery = useQuery({
    queryKey: ['secteurs', 'active', user?.id],
    queryFn: getActiveSecteursApi,
  });

  const sitesQuery = useQuery({
    queryKey: ['sites', user?.id],
    queryFn: getSitesApi,
  });

  const interventionsQuery = useQuery({
    queryKey: ['interventions', 'client', user?.id],
    queryFn: () => getInterventionsApi(),
  });

  const statistiquesQuery = useQuery({
    queryKey: [
      'statistiques',
      'secteurs',
      user?.id,
      statsStartDate,
      statsEndDate,
    ],
    queryFn: () =>
      getSecteurStatistiquesApi({
        startDate: statsStartDate || undefined,
        endDate: statsEndDate || undefined,
      }),
  });

  const detailQuery = useQuery({
    queryKey: ['intervention', selectedInterventionId],
    queryFn: () => getInterventionApi(selectedInterventionId),
    enabled: Boolean(selectedInterventionId),
  });

  const createSiteMutation = useMutation({
    mutationFn: createSiteApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sites'] });
    },
  });

  const updateSiteMutation = useMutation({
    mutationFn: updateSiteApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sites'] });
      queryClient.invalidateQueries({ queryKey: ['interventions'] });
    },
  });

  const createInterventionMutation = useMutation({
    mutationFn: createInterventionApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interventions'] });
      queryClient.invalidateQueries({ queryKey: ['statistiques'] });
    },
  });

  const noteMutation = useMutation({
    mutationFn: addInterventionNoteApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['intervention', selectedInterventionId] });
      queryClient.invalidateQueries({ queryKey: ['interventions'] });
    },
  });

  const secteurs = secteursQuery.data?.secteurs || EMPTY_LIST;
  const sites = sitesQuery.data?.sites || EMPTY_LIST;
  const interventions = interventionsQuery.data?.interventions || EMPTY_LIST;
  const statistiques = statistiquesQuery.data?.statistiques || EMPTY_LIST;

  const editingSite = sites.find((site) => site._id === editingSiteId);
  const editingSiteLocked =
    Boolean(editingSite) &&
    siteHasIntervention(interventions, editingSite._id);

  const currentSectorIsInactive =
    editingSite &&
    secteur &&
    !secteurs.some((item) => item._id === secteur);

  const filteredInterventions = interventions.filter((intervention) => {
    const siteId = getInterventionSiteId(intervention);
    const sectorId = intervention.secteur?._id || intervention.secteur;

    if (statusFilter && intervention.status !== statusFilter) {
      return false;
    }

    if (secteurFilter && sectorId !== secteurFilter) {
      return false;
    }

    return Boolean(siteId);
  });

  const sectorsForFilter = [...secteurs];
  interventions.forEach((intervention) => {
    if (
      intervention.secteur &&
      !sectorsForFilter.some((item) => item._id === intervention.secteur._id)
    ) {
      sectorsForFilter.push(intervention.secteur);
    }
  });

  const totalInterventions = interventions.length;
  const openInterventions = interventions.filter(
    (item) => item.status === 'à prendre en charge',
  ).length;
  const assignedInterventionsCount = interventions.filter(
    (item) => item.status === 'affectée',
  ).length;
  const inProgressInterventionsCount = interventions.filter(
    (item) => item.status === 'en_cours',
  ).length;
  const activeInterventions = assignedInterventionsCount + inProgressInterventionsCount;
  const completedInterventions = interventions.filter(
    (item) => item.status === 'terminee',
  ).length;

  const statusChartItems = [
    { label: 'À prendre en charge', value: openInterventions, color: STATUS_COLORS.open },
    { label: 'Affectées', value: assignedInterventionsCount, color: STATUS_COLORS.assigned },
    { label: 'En cours', value: inProgressInterventionsCount, color: STATUS_COLORS.progress },
    { label: 'Terminées', value: completedInterventions, color: STATUS_COLORS.done },
  ];

  const sectorChartItems = statistiques.slice(0, 6).map((item) => ({
    label: item.label,
    value: item.totalInterventions,
    color: item.isActive === false ? '#cbd5e1' : 'var(--lime)',
  }));

  const mapMarkers = useMemo(() => {
    const site_markers = sites.map((site) => ({
      id: `site-${site._id}`,
      lat: site.localisation?.coordinates?.[1],
      lng: site.localisation?.coordinates?.[0],
      label: `Site : ${site.name}`,
      description: site.address,
      color: '#2563eb',
    }));

    const intervention_markers = interventions.map((intervention) => ({
      id: `intervention-${intervention._id}`,
      lat: intervention.location?.coordinates?.[1],
      lng: intervention.location?.coordinates?.[0],
      label: `Intervention : ${intervention.title}`,
      description: `${intervention.secteur?.label || 'Secteur'} · ${get_status_label(intervention.status)}`,
      color: intervention.status === 'terminee' ? '#16a34a' : '#f97316',
    }));

    return [...site_markers, ...intervention_markers];
  }, [sites, interventions]);

  const resetForm = () => {
    setEditingSiteId(null);
    setName('');
    setAddress('');
    setSecteur('');
    setLongitude('');
    setLatitude('');
    setFormError('');
    setFormDetails([]);
  };

  const handleEditClick = (site) => {
    setSuccessMessage('');
    setFormError('');
    setFormDetails([]);
    setEditingSiteId(site._id);
    setName(site.name || '');
    setAddress(site.address || '');
    setSecteur(site.secteur?._id || site.secteur || '');
    setLongitude(
      site.localisation?.coordinates?.[0] !== undefined
        ? String(site.localisation.coordinates[0])
        : '',
    );
    setLatitude(
      site.localisation?.coordinates?.[1] !== undefined
        ? String(site.localisation.coordinates[1])
        : '',
    );
  };

  const handleSiteSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setFormDetails([]);
    setSuccessMessage('');

    const trimmedName = name.trim();
    const trimmedAddress = address.trim();

    if (!trimmedName || !trimmedAddress) {
      setFormError("Veuillez remplir le nom et l'adresse.");
      return;
    }

    try {
      if (editingSiteId) {
        const payload = {
          name: trimmedName,
          address: trimmedAddress,
        };

        if (secteur && !editingSiteLocked) {
          payload.secteur = secteur;
        }

        if (longitude !== '' && latitude !== '' && !editingSiteLocked) {
          const lngValue = Number(longitude);
          const latValue = Number(latitude);

          if (Number.isNaN(lngValue) || Number.isNaN(latValue)) {
            setFormError('Veuillez saisir des coordonnées numériques valides.');
            return;
          }

          payload.localisation = {
            type: 'Point',
            coordinates: [lngValue, latValue],
          };
        }

        await updateSiteMutation.mutateAsync({ id: editingSiteId, payload });
        resetForm();
        setSuccessMessage('Site mis à jour avec succès.');
      } else {
        const lngValue = Number(longitude);
        const latValue = Number(latitude);

        if (!secteur) {
          setFormError('Veuillez choisir un secteur.');
          return;
        }

        if (
          longitude === '' ||
          latitude === '' ||
          Number.isNaN(lngValue) ||
          Number.isNaN(latValue)
        ) {
          setFormError('Veuillez saisir des coordonnées numériques valides.');
          return;
        }

        const payload = {
          name: trimmedName,
          address: trimmedAddress,
          secteur,
          localisation: {
            type: 'Point',
            coordinates: [lngValue, latValue],
          },
        };

        await createSiteMutation.mutateAsync(payload);
        resetForm();
        setSuccessMessage('Site créé avec succès.');
      }
    } catch (error) {
      const responseData = error.response?.data;
      if (responseData) {
        setFormError(
          responseData.message || 'Erreur lors de la sauvegarde du site.',
        );
        setFormDetails(
          Array.isArray(responseData.errors) ? responseData.errors : [],
        );
      } else {
        setFormError('Impossible de contacter le serveur Backend.');
      }
    }
  };

  const handleInterventionSubmit = async (event) => {
    event.preventDefault();
    setInterventionError('');
    setInterventionSuccess('');

    if (!interventionSiteId) {
      setInterventionError('Veuillez choisir un site.');
      return;
    }

    if (!interventionTitle.trim() || !interventionDescription.trim()) {
      setInterventionError("Veuillez remplir le titre et la description.");
      return;
    }

    try {
      await createInterventionMutation.mutateAsync({
        title: interventionTitle.trim(),
        description: interventionDescription.trim(),
        site: interventionSiteId,
      });

      setInterventionTitle('');
      setInterventionDescription('');
      setInterventionSiteId('');
      setInterventionSuccess('Intervention créée avec succès.');
    } catch (error) {
      setInterventionError(
        error.response?.data?.message ||
          "Impossible de créer l'intervention.",
      );
    }
  };

  const isSavingSite =
    createSiteMutation.isPending || updateSiteMutation.isPending;

  return (
    <DashboardLayout
      title="Dashboard Client"
      subtitle="Pilotez vos sites, vos interventions et vos statistiques."
      navItems={CLIENT_NAV}
      activeNav={activeTab}
      onNavChange={setActiveTab}
    >
      {activeTab === 'overview' && (
        <>
          <section className="dashboard-hero">
            <div className="dashboard-hero-copy">
              <span className="dashboard-hero-eyebrow">Vue d'ensemble</span>
              <h2>Bonjour, {user?.name?.split(' ')[0] || 'Client'}.</h2>
              <p>
                Suivez vos sites, vos interventions et l'activité de vos secteurs
                depuis un seul espace.
              </p>
            </div>
            <div className="dashboard-hero-actions">
              <button
                type="button"
                className="btn-lime"
                onClick={() => setActiveTab('interventions')}
              >
                Créer une intervention
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setActiveTab('sites')}
              >
                Gérer mes sites
              </button>
            </div>
          </section>

          <div className="stat-grid">
            <StatCard
              label="Sites"
              value={sites.length}
              hint="Sites géolocalisés"
              icon="pin"
              tone="lime"
            />
            <StatCard
              label="Interventions"
              value={totalInterventions}
              hint="Total enregistré"
              icon="clipboard"
              tone="dark"
            />
            <StatCard
              label="À prendre en charge"
              value={openInterventions}
              hint="En attente d'un technicien"
              icon="clock"
              tone="orange"
            />
            <StatCard
              label="En cours"
              value={activeInterventions}
              hint="Affectées ou démarrées"
              icon="navigation"
              tone="blue"
            />
            <StatCard
              label="Terminées"
              value={completedInterventions}
              hint="Interventions clôturées"
              icon="check-circle"
              tone="green"
            />
          </div>

          <div className="dashboard-grid">
            <section className="client-panel">
              <div className="client-panel-header">
                <div>
                  <h2 className="client-panel-title">Répartition des interventions</h2>
                  <p className="client-panel-subtitle">
                    Répartition par statut sur l'ensemble de vos sites.
                  </p>
                </div>
              </div>
              <DonutChart items={statusChartItems} totalLabel="interventions" />
            </section>

            <section className="client-panel">
              <div className="client-panel-header">
                <div>
                  <h2 className="client-panel-title">Charge par secteur</h2>
                  <p className="client-panel-subtitle">
                    Nombre d'interventions enregistrées par secteur.
                  </p>
                </div>
              </div>
              {statistiquesQuery.isLoading ? (
                <div className="chart-empty">Chargement des statistiques...</div>
              ) : (
                <BarChart
                  items={sectorChartItems}
                  emptyLabel="Aucune statistique disponible pour le moment."
                />
              )}
            </section>
          </div>

          <div className="dashboard-split">
            <section className="client-panel panel-map">
              <div className="client-panel-header">
                <div>
                  <h2 className="client-panel-title">Carte des sites et interventions</h2>
                  <p className="client-panel-subtitle">
                    Visualisez vos points d'intervention et leur statut.
                  </p>
                </div>
              </div>
              <MapView markers={mapMarkers} height="390px" />
            </section>

            <section className="client-panel">
              <div className="client-panel-header">
                <div>
                  <h2 className="client-panel-title">Dernières interventions</h2>
                  <p className="client-panel-subtitle">
                    Les demandes les plus récentes de vos sites.
                  </p>
                </div>
                <span className="client-count">{interventions.length}</span>
              </div>

              {interventionsQuery.isLoading && (
                <div className="client-empty">Chargement des interventions...</div>
              )}
              {!interventionsQuery.isLoading && interventions.length === 0 && (
                <div className="client-empty">
                  Aucune intervention pour le moment.
                </div>
              )}

              <div className="quick-list">
                {interventions.slice(0, 4).map((intervention) => (
                  <article className="quick-list-item" key={intervention._id}>
                    <div>
                      <h3>{intervention.title}</h3>
                      <p>
                        {intervention.site?.name || 'Site'} ·{' '}
                        {intervention.secteur?.label || 'Secteur'}
                      </p>
                      <StatusBadge status={intervention.status} />
                    </div>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        setSelectedInterventionId(intervention._id);
                        setActiveTab('interventions');
                      }}
                    >
                      Détails
                    </button>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </>
      )}

      {activeTab === 'sites' && (
        <div className="client-sections">
          <section className="client-panel">
            <div className="client-panel-header">
              <h2 className="client-panel-title">
                {editingSiteId ? 'Modifier un site' : 'Ajouter un site'}
              </h2>
            </div>

            {successMessage && (
              <div className="client-success" role="status">
                {successMessage}
              </div>
            )}

            {formError && (
              <div className="client-alert" role="alert">
                <div>{formError}</div>
                {formDetails.length > 1 && (
                  <ul>
                    {formDetails.map((errMsg, index) => (
                      <li key={index}>{errMsg}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <form className="site-form" onSubmit={handleSiteSubmit} noValidate>
              <div className="site-form-grid">
                <div className="site-field">
                  <label className="site-label" htmlFor="site-name">
                    Nom du site
                  </label>
                  <input
                    id="site-name"
                    type="text"
                    className="site-input"
                    placeholder="Agence Kenitra Centre"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div className="site-field">
                  <label className="site-label" htmlFor="site-secteur">
                    Secteur
                  </label>
                  <select
                    id="site-secteur"
                    className="site-input"
                    value={secteur}
                    onChange={(e) => setSecteur(e.target.value)}
                    disabled={editingSiteLocked}
                  >
                    <option value="">Choisir un secteur</option>
                    {currentSectorIsInactive && (
                      <option value={secteur}>
                        {editingSite?.secteur?.label || 'Secteur inactif'} (inactif)
                      </option>
                    )}
                    {secteurs.map((item) => (
                      <option key={item._id} value={item._id}>
                        {item.label} ({item.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="site-field site-field--full">
                  <label className="site-label" htmlFor="site-address">
                    Adresse
                  </label>
                  <input
                    id="site-address"
                    type="text"
                    className="site-input"
                    placeholder="Avenue Mohammed V, Kenitra"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>

                <div className="site-field">
                  <label className="site-label" htmlFor="site-lng">
                    Longitude
                  </label>
                  <input
                    id="site-lng"
                    type="number"
                    step="any"
                    className="site-input"
                    placeholder="-6.5802"
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                    disabled={editingSiteLocked}
                  />
                </div>

                <div className="site-field">
                  <label className="site-label" htmlFor="site-lat">
                    Latitude
                  </label>
                  <input
                    id="site-lat"
                    type="number"
                    step="any"
                    className="site-input"
                    placeholder="34.2610"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                    disabled={editingSiteLocked}
                  />
                </div>
              </div>

              {editingSiteLocked && (
                <p className="form-hint">
                  Le secteur et la position sont verrouillés après la première
                  intervention. Le nom et l'adresse restent modifiables.
                </p>
              )}

              <div className="site-form-actions">
                <button type="submit" className="btn-lime" disabled={isSavingSite}>
                  {isSavingSite
                    ? 'Enregistrement...'
                    : editingSiteId
                      ? 'Mettre à jour'
                      : 'Créer le site'}
                </button>

                {editingSiteId && (
                  <button type="button" className="btn-secondary" onClick={resetForm}>
                    Annuler
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="client-panel">
            <div className="client-panel-header">
              <div>
                <h2 className="client-panel-title">Mes sites</h2>
                <p className="client-panel-subtitle">
                  Chaque site est rattaché à un secteur et à une position GeoJSON.
                </p>
              </div>
              <span className="client-count">{sites.length}</span>
            </div>

            {sitesQuery.isLoading && (
              <div className="client-empty">Chargement de vos sites...</div>
            )}

            {!sitesQuery.isLoading && sites.length === 0 && (
              <div className="client-empty">
                Aucun site enregistré pour le moment.
              </div>
            )}

            <div className="sites-list">
              {sites.map((site) => {
                const locked = siteHasIntervention(interventions, site._id);

                return (
                  <article className="site-card" key={site._id}>
                    <div>
                      <h3 className="site-card-title">{site.name}</h3>
                      <p className="site-card-meta">Adresse : {site.address}</p>
                      <p className="site-card-meta">
                        Secteur : {site.secteur?.label || 'N/A'}{' '}
                        {site.secteur?.code ? `(${site.secteur.code})` : ''}
                        {site.secteur?.isActive === false && (
                          <span className="inactive-tag">Inactif</span>
                        )}
                      </p>
                      <p className="site-card-meta">
                        Coordonnées : {site.localisation?.coordinates?.[0]},{' '}
                        {site.localisation?.coordinates?.[1]}
                      </p>
                      {locked && (
                        <p className="site-card-meta">
                          Secteur et position verrouillés.
                        </p>
                      )}
                    </div>

                    <div className="site-card-actions">
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => handleEditClick(site)}
                      >
                        Modifier
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {activeTab === 'interventions' && (
        <div className="client-sections">
          {selectedInterventionId && (
            <section className="client-panel">
              <div className="client-panel-header">
                <h2 className="client-panel-title">Détail de l'intervention</h2>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setSelectedInterventionId(null)}
                >
                  Fermer
                </button>
              </div>
              {detailQuery.isLoading && (
                <div className="client-empty">Chargement du détail...</div>
              )}
              {detailQuery.isError && (
                <div className="client-alert">
                  Impossible de charger le détail de l'intervention.
                </div>
              )}
              {detailQuery.data?.intervention && (
                <InterventionDetails
                  intervention={detailQuery.data.intervention}
                  canAddNote={detailQuery.data.intervention.status !== 'terminee'}
                  onAddNote={(content) =>
                    noteMutation.mutateAsync({
                      id: detailQuery.data.intervention._id,
                      content,
                    })
                  }
                />
              )}
            </section>
          )}

          <section className="client-panel">
            <div className="client-panel-header">
              <h2 className="client-panel-title">Créer une intervention</h2>
            </div>

            {interventionSuccess && (
              <div className="client-success" role="status">
                {interventionSuccess}
              </div>
            )}

            {interventionError && (
              <div className="client-alert" role="alert">
                {interventionError}
              </div>
            )}

            {sites.length === 0 && (
              <div className="client-empty">
                Créez d'abord un site avant de créer une intervention.
              </div>
            )}

            {sites.length > 0 && (
              <form className="site-form" onSubmit={handleInterventionSubmit}>
                <div className="site-form-grid">
                  <div className="site-field">
                    <label className="site-label" htmlFor="intervention-site">
                      Site
                    </label>
                    <select
                      id="intervention-site"
                      className="site-input"
                      value={interventionSiteId}
                      onChange={(e) => setInterventionSiteId(e.target.value)}
                    >
                      <option value="">Choisir un site</option>
                      {sites
                        .filter((site) => site.secteur?.isActive !== false)
                        .map((site) => (
                          <option key={site._id} value={site._id}>
                            {site.name}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div className="site-field">
                    <label className="site-label" htmlFor="intervention-title">
                      Titre
                    </label>
                    <input
                      id="intervention-title"
                      type="text"
                      className="site-input"
                      placeholder="Fuite d'eau"
                      value={interventionTitle}
                      onChange={(e) => setInterventionTitle(e.target.value)}
                    />
                  </div>

                  <div className="site-field site-field--full">
                    <label
                      className="site-label"
                      htmlFor="intervention-description"
                    >
                      Description
                    </label>
                    <textarea
                      id="intervention-description"
                      className="site-input"
                      rows="3"
                      placeholder="Décrivez le problème..."
                      value={interventionDescription}
                      onChange={(e) => setInterventionDescription(e.target.value)}
                    />
                  </div>
                </div>

                <div className="site-form-actions">
                  <button
                    type="submit"
                    className="btn-lime"
                    disabled={createInterventionMutation.isPending}
                  >
                    {createInterventionMutation.isPending
                      ? 'Création...'
                      : "Créer l'intervention"}
                  </button>
                </div>
              </form>
            )}
          </section>

          <section className="client-panel">
            <div className="client-panel-header">
              <h2 className="client-panel-title">Mes interventions</h2>
              <span className="client-count">{filteredInterventions.length}</span>
            </div>

            <div className="filters-row">
              <div className="site-field">
                <label className="site-label" htmlFor="filter-status">
                  Statut
                </label>
                <select
                  id="filter-status"
                  className="site-input"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="">Tous les statuts</option>
                  {INTERVENTION_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {get_status_label(status)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="site-field">
                <label className="site-label" htmlFor="filter-secteur">
                  Secteur
                </label>
                <select
                  id="filter-secteur"
                  className="site-input"
                  value={secteurFilter}
                  onChange={(e) => setSecteurFilter(e.target.value)}
                >
                  <option value="">Tous les secteurs</option>
                  {sectorsForFilter.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {interventionsQuery.isLoading && (
              <div className="client-empty">Chargement des interventions...</div>
            )}

            {!interventionsQuery.isLoading &&
              filteredInterventions.length === 0 && (
                <div className="client-empty">
                  Aucune intervention ne correspond aux filtres.
                </div>
              )}

            <div className="intervention-list">
              {filteredInterventions.map((intervention) => (
                <article className="intervention-card" key={intervention._id}>
                  <div>
                    <h3>{intervention.title}</h3>
                    <p>
                      {intervention.site?.name || 'Site'} ·{' '}
                      {intervention.secteur?.label || 'Secteur'}
                    </p>
                    <p>{intervention.description}</p>
                  </div>
                  <div className="intervention-card-actions">
                    <StatusBadge status={intervention.status} />
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setSelectedInterventionId(intervention._id)}
                    >
                      Détails
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {activeTab === 'statistiques' && (
        <div className="client-sections">
          <section className="client-panel">
            <div className="client-panel-header">
              <h2 className="client-panel-title">
                Statistiques par secteur
              </h2>
            </div>

            <div className="filters-row">
              <div className="site-field">
                <label className="site-label" htmlFor="stats-start">
                  Date de début
                </label>
                <input
                  id="stats-start"
                  type="date"
                  className="site-input"
                  value={statsStartDate}
                  onChange={(e) => setStatsStartDate(e.target.value)}
                />
              </div>

              <div className="site-field">
                <label className="site-label" htmlFor="stats-end">
                  Date de fin
                </label>
                <input
                  id="stats-end"
                  type="date"
                  className="site-input"
                  value={statsEndDate}
                  onChange={(e) => setStatsEndDate(e.target.value)}
                />
              </div>
            </div>

            {statistiquesQuery.isLoading && (
              <div className="client-empty">Chargement des statistiques...</div>
            )}

            {statistiquesQuery.isError && (
              <div className="client-alert">
                Impossible de charger les statistiques.
              </div>
            )}

            {!statistiquesQuery.isLoading &&
              statistiques.length === 0 && (
                <div className="client-empty">
                  Aucune donnée pour la période choisie.
                </div>
              )}

            {statistiques.length > 0 && (
              <div className="table-wrapper">
                <table className="stats-table">
                  <thead>
                    <tr>
                      <th>Secteur</th>
                      <th>Total</th>
                      <th>Terminées</th>
                      <th>Durée moyenne</th>
                    </tr>
                  </thead>
                  <tbody>
                    {statistiques.map((item) => (
                      <tr key={item.secteurId || item.code}>
                        <td>
                          {item.label}{' '}
                          {item.isActive === false && (
                            <span className="inactive-tag">Inactif</span>
                          )}
                        </td>
                        <td>{item.totalInterventions}</td>
                        <td>{item.completedInterventions}</td>
                        <td>
                          {item.averageResolutionMinutes === null
                            ? '—'
                            : `${item.averageResolutionMinutes} min`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}

export default ClientDashboard;
