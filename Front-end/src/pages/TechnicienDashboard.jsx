import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import DashboardLayout from '../components/DashboardLayout';
import { BarChart, DonutChart } from '../components/DashboardCharts';
import MapView from '../components/MapView';
import InterventionDetails from '../components/InterventionDetails';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { get_status_label } from '../constants/interventions';
import {
  acceptInterventionApi,
  addInterventionNoteApi,
  getInterventionApi,
  getInterventionsApi,
  getNearbyInterventionsApi,
  updateDisponibiliteApi,
  updateInterventionStatusApi,
  updatePositionApi,
} from '../services/api';
import './ClientDashboard.css';

const EMPTY_LIST = [];

const TECHNICIEN_NAV = [
  { id: 'overview', label: "Vue d'ensemble", icon: 'grid' },
  { id: 'missions', label: 'Missions', icon: 'navigation' },
  { id: 'position', label: 'Ma position', icon: 'crosshair' },
  { id: 'history', label: 'Historique', icon: 'check' },
];

function TechnicienDashboard() {
  const queryClient = useQueryClient();
  const { user, updateUser } = useAuth();

  const initialCoordinates = user?.localisation?.coordinates || [];

  const [radius, setRadius] = useState('10');
  const [longitude, setLongitude] = useState(
    initialCoordinates[0] !== undefined ? String(initialCoordinates[0]) : '',
  );
  const [latitude, setLatitude] = useState(
    initialCoordinates[1] !== undefined ? String(initialCoordinates[1]) : '',
  );
  const [positionMessage, setPositionMessage] = useState('');
  const [positionError, setPositionError] = useState('');
  const [availabilityMessage, setAvailabilityMessage] = useState('');
  const [availabilityError, setAvailabilityError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  const assignedQuery = useQuery({
    queryKey: ['interventions', 'technicien', user?.id],
    queryFn: () => getInterventionsApi(),
  });

  const hasLocation =
    Array.isArray(user?.localisation?.coordinates) &&
    user.localisation.coordinates.length === 2;

  const nearbyQuery = useQuery({
    queryKey: ['interventions', 'nearby', user?.id, radius],
    queryFn: () => getNearbyInterventionsApi(radius),
    enabled:
      hasLocation &&
      Number(radius) >= 0.1 &&
      Number(radius) <= 50,
  });

  const assignedInterventions =
    assignedQuery.data?.interventions || EMPTY_LIST;
  const nearbyInterventions = nearbyQuery.data?.interventions || EMPTY_LIST;

  const activeMission =
    assignedInterventions.find(
      (intervention) =>
        intervention.status === 'affectée' ||
        intervention.status === 'en_cours',
    ) || null;

  const completedInterventions = assignedInterventions.filter(
    (intervention) => intervention.status === 'terminee',
  );

  const activeDetailQuery = useQuery({
    queryKey: ['intervention', activeMission?._id],
    queryFn: () => getInterventionApi(activeMission._id),
    enabled: Boolean(activeMission),
  });

  const availabilityMutation = useMutation({
    mutationFn: updateDisponibiliteApi,
    onSuccess: (data) => {
      updateUser({ disponible: data.user.disponible });
      setAvailabilityError('');
      setAvailabilityMessage(
        data.user.disponible
          ? 'Vous êtes maintenant disponible.'
          : 'Vous êtes maintenant indisponible.',
      );
    },
    onError: (error) => {
      setAvailabilityMessage('');
      setAvailabilityError(
        error.response?.data?.message ||
          'Impossible de modifier la disponibilité.',
      );
    },
  });

  const positionMutation = useMutation({
    mutationFn: updatePositionApi,
    onSuccess: (data) => {
      updateUser({
        localisation: data.user.localisation,
        positionUpdatedAt: data.user.positionUpdatedAt,
      });
      setPositionError('');
      setPositionMessage('Position mise à jour.');
      queryClient.invalidateQueries({ queryKey: ['interventions', 'nearby'] });
    },
    onError: (error) => {
      setPositionMessage('');
      setPositionError(
        error.response?.data?.message || 'Impossible de mettre à jour la position.',
      );
    },
  });

  const acceptMutation = useMutation({
    mutationFn: acceptInterventionApi,
    onSuccess: () => {
      setActionError('');
      setActionMessage('Intervention acceptée. Elle est maintenant votre mission active.');
      queryClient.invalidateQueries({ queryKey: ['interventions'] });
    },
    onError: (error) => {
      setActionMessage('');
      setActionError(
        error.response?.data?.message || "Impossible d'accepter l'intervention.",
      );
    },
  });

  const statusMutation = useMutation({
    mutationFn: updateInterventionStatusApi,
    onSuccess: (data) => {
      setActionError('');
      setActionMessage(
        data.intervention.status === 'en_cours'
          ? 'Intervention démarrée.'
          : 'Intervention terminée.',
      );
      queryClient.invalidateQueries({ queryKey: ['interventions'] });
      queryClient.invalidateQueries({ queryKey: ['intervention'] });
    },
    onError: (error) => {
      setActionMessage('');
      setActionError(
        error.response?.data?.message ||
          "Impossible de modifier le statut de l'intervention.",
      );
    },
  });

  const noteMutation = useMutation({
    mutationFn: addInterventionNoteApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['intervention'] });
      queryClient.invalidateQueries({ queryKey: ['interventions'] });
    },
  });

  const handleAvailabilityChange = () => {
    setAvailabilityMessage('');
    setAvailabilityError('');
    availabilityMutation.mutate(!user.disponible);
  };

  const handlePositionSubmit = (event) => {
    event.preventDefault();
    setPositionMessage('');
    setPositionError('');

    const lngValue = Number(longitude);
    const latValue = Number(latitude);

    if (
      longitude === '' ||
      latitude === '' ||
      Number.isNaN(lngValue) ||
      Number.isNaN(latValue) ||
      lngValue < -180 ||
      lngValue > 180 ||
      latValue < -90 ||
      latValue > 90
    ) {
      setPositionError('Veuillez saisir une longitude et une latitude valides.');
      return;
    }

    positionMutation.mutate({
      type: 'Point',
      coordinates: [lngValue, latValue],
    });
  };

  const handleUseBrowserPosition = () => {
    setPositionMessage('');
    setPositionError('');

    if (!navigator.geolocation) {
      setPositionError("La géolocalisation n'est pas disponible dans ce navigateur.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLongitude(String(position.coords.longitude));
        setLatitude(String(position.coords.latitude));
        setPositionMessage(
          'Position récupérée. Cliquez sur "Mettre à jour" pour l’enregistrer.',
        );
      },
      () => {
        setPositionError('Impossible de récupérer la position du navigateur.');
      },
    );
  };

  const handleAccept = (interventionId) => {
    setActionMessage('');
    setActionError('');

    if (!user.disponible) {
      setActionError('Vous devez être disponible pour accepter une intervention.');
      return;
    }

    if (activeMission) {
      setActionError('Vous avez déjà une mission active.');
      return;
    }

    acceptMutation.mutate({
      id: interventionId,
      radius: Number(radius),
    });
  };

  const handleStatusChange = (interventionId, status) => {
    setActionMessage('');
    setActionError('');
    statusMutation.mutate({ id: interventionId, status });
  };

  const mapMarkers = useMemo(() => {
    const markers = [];

    if (hasLocation) {
      markers.push({
        id: 'technicien',
        lat: user.localisation.coordinates[1],
        lng: user.localisation.coordinates[0],
        label: 'Ma position',
        description: user.name,
        color: '#16a34a',
      });
    }

    nearbyInterventions.forEach((intervention) => {
      markers.push({
        id: `nearby-${intervention._id}`,
        lat: intervention.location?.coordinates?.[1],
        lng: intervention.location?.coordinates?.[0],
        label: intervention.title,
        description: `${intervention.distanceKm} km · ${intervention.secteur?.label || 'Secteur'}`,
        color: '#f97316',
      });
    });

    if (activeMission) {
      markers.push({
        id: `active-${activeMission._id}`,
        lat: activeMission.location?.coordinates?.[1],
        lng: activeMission.location?.coordinates?.[0],
        label: `Mission active : ${activeMission.title}`,
        description: get_status_label(activeMission.status),
        color: '#dc2626',
      });
    }

    return markers;
  }, [hasLocation, user, nearbyInterventions, activeMission]);

  const activityChartItems = [
    {
      label: 'Mission active',
      value: activeMission ? 1 : 0,
      color: '#dc2626',
    },
    {
      label: 'Interventions proches',
      value: nearbyInterventions.length,
      color: '#f97316',
    },
    {
      label: 'Terminées',
      value: completedInterventions.length,
      color: '#16a34a',
    },
  ];

  const distanceChartItems = nearbyInterventions.map((intervention) => ({
    label: intervention.title,
    value: intervention.distanceKm,
    color: 'var(--lime)',
  }));

  return (
    <DashboardLayout
      title="Dashboard Technicien"
      subtitle="Gérez votre disponibilité, votre position et vos interventions."
      navItems={TECHNICIEN_NAV}
      activeNav={activeTab}
      onNavChange={setActiveTab}
    >
      {activeTab === 'overview' && (
        <>
          <section className="dashboard-hero">
            <div className="dashboard-hero-copy">
              <span className="dashboard-hero-eyebrow">
                {user?.disponible ? 'Disponible' : 'Indisponible'}
              </span>
              <h2>Bonjour, {user?.name?.split(' ')[0] || 'Technicien'}.</h2>
              <p>
                Retrouvez votre mission active, les interventions proches et
                l'état de votre position depuis un seul espace.
              </p>
            </div>
            <div className="dashboard-hero-actions">
              <button
                type="button"
                className="btn-lime"
                onClick={() => setActiveTab('missions')}
              >
                Voir les missions
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setActiveTab('position')}
              >
                Mettre à jour ma position
              </button>
            </div>
          </section>

          <div className="stat-grid">
            <StatCard
              label="Disponibilité"
              value={user?.disponible ? 'Disponible' : 'Indisponible'}
              hint="Statut de votre compte"
              icon="check-circle"
              tone={user?.disponible ? 'green' : 'orange'}
            />
            <StatCard
              label="Mission active"
              value={activeMission ? '1' : '0'}
              hint="Mission en cours ou affectée"
              icon="navigation"
              tone="dark"
            />
            <StatCard
              label="Interventions proches"
              value={nearbyInterventions.length}
              hint={`Dans un rayon de ${radius} km`}
              icon="pin"
              tone="lime"
            />
            <StatCard
              label="Terminées"
              value={completedInterventions.length}
              hint="Missions clôturées"
              icon="check-circle"
              tone="blue"
            />
          </div>

          <div className="dashboard-grid">
            <section className="client-panel">
              <div className="client-panel-header">
                <div>
                  <h2 className="client-panel-title">Répartition de votre activité</h2>
                  <p className="client-panel-subtitle">
                    Mission active, interventions proches et missions terminées.
                  </p>
                </div>
              </div>
              <DonutChart items={activityChartItems} totalLabel="activités" />
            </section>

            <section className="client-panel">
              <div className="client-panel-header">
                <div>
                  <h2 className="client-panel-title">Distances des interventions</h2>
                  <p className="client-panel-subtitle">
                    Interventions ouvertes les plus proches de votre position.
                  </p>
                </div>
              </div>
              <BarChart
                items={distanceChartItems}
                valueSuffix=" km"
                emptyLabel="Aucune intervention proche à afficher."
              />
            </section>
          </div>

          <div className="dashboard-split">
            <section className="client-panel panel-map">
              <div className="client-panel-header">
                <div>
                  <h2 className="client-panel-title">Carte des interventions</h2>
                  <p className="client-panel-subtitle">
                    Votre position, les interventions proches et la mission active.
                  </p>
                </div>
              </div>
              <MapView markers={mapMarkers} height="390px" />
            </section>

            <section className="client-panel">
              <div className="client-panel-header">
                <div>
                  <h2 className="client-panel-title">Mission active</h2>
                  <p className="client-panel-subtitle">
                    Votre mission en cours ou affectée.
                  </p>
                </div>
              </div>

              {!activeMission && (
                <div className="client-empty">
                  Aucune mission active pour le moment.
                </div>
              )}

              {activeMission && (
                <div className="mission-preview">
                  <StatusBadge status={activeMission.status} />
                  <h3>{activeMission.title}</h3>
                  <p>
                    {activeMission.site?.name || 'Site'} ·{' '}
                    {activeMission.secteur?.label || 'Secteur'}
                  </p>
                  <button
                    type="button"
                    className="btn-lime"
                    onClick={() => setActiveTab('missions')}
                  >
                    Ouvrir la mission
                  </button>
                </div>
              )}
            </section>
          </div>
        </>
      )}

      {activeTab === 'missions' && (
        <div className="client-sections">
          {actionMessage && (
            <div className="client-success" role="status">
              {actionMessage}
            </div>
          )}
          {actionError && (
            <div className="client-alert" role="alert">
              {actionError}
            </div>
          )}

          <section className="client-panel">
            <div className="client-panel-header">
              <div>
                <h2 className="client-panel-title">Interventions proches</h2>
                <p className="client-panel-subtitle">
                  Recherchez les demandes ouvertes autour de votre position.
                </p>
              </div>
              <div className="radius-control">
                <label htmlFor="radius">Rayon (km)</label>
                <input
                  id="radius"
                  type="number"
                  min="0.1"
                  max="50"
                  step="0.1"
                  className="site-input"
                  value={radius}
                  onChange={(event) => setRadius(event.target.value)}
                />
              </div>
            </div>

            {!hasLocation && (
              <div className="client-alert">
                Mettez à jour votre position pour rechercher les interventions proches.
              </div>
            )}

            {hasLocation && nearbyQuery.isLoading && (
              <div className="client-empty">Recherche des interventions...</div>
            )}

            {hasLocation && nearbyQuery.isError && (
              <div className="client-alert">
                Impossible de charger les interventions proches.
              </div>
            )}

            <MapView markers={mapMarkers} height="360px" />

            {hasLocation && nearbyInterventions.length === 0 && (
              <div className="client-empty">
                Aucune intervention ouverte dans ce rayon.
              </div>
            )}

            <div className="intervention-list">
              {nearbyInterventions.map((intervention) => (
                <article className="intervention-card" key={intervention._id}>
                  <div>
                    <h3>{intervention.title}</h3>
                    <p>{intervention.description}</p>
                    <p>
                      {intervention.secteur?.label || 'Secteur'} ·{' '}
                      <strong>{intervention.distanceKm} km</strong>
                    </p>
                  </div>
                  <div className="intervention-card-actions">
                    <StatusBadge status={intervention.status} />
                    <button
                      type="button"
                      className="btn-lime"
                      onClick={() => handleAccept(intervention._id)}
                      disabled={
                        !user?.disponible ||
                        Boolean(activeMission) ||
                        acceptMutation.isPending
                      }
                    >
                      Accepter
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {!user?.disponible && (
              <p className="form-hint">
                Vous pouvez consulter les interventions, mais vous devez être
                disponible pour en accepter une.
              </p>
            )}
          </section>

          <section className="client-panel">
            <div className="client-panel-header">
              <div>
                <h2 className="client-panel-title">Mission active</h2>
                <p className="client-panel-subtitle">
                  Faites avancer la mission et ajoutez vos notes d'intervention.
                </p>
              </div>
              {activeMission?.status === 'affectée' && (
                <button
                  type="button"
                  className="btn-lime"
                  onClick={() => handleStatusChange(activeMission._id, 'en_cours')}
                  disabled={statusMutation.isPending}
                >
                  Démarrer
                </button>
              )}
              {activeMission?.status === 'en_cours' && (
                <button
                  type="button"
                  className="btn-lime"
                  onClick={() => handleStatusChange(activeMission._id, 'terminee')}
                  disabled={statusMutation.isPending}
                >
                  Terminer
                </button>
              )}
            </div>

            {!activeMission && (
              <div className="client-empty">
                Aucune mission active pour le moment.
              </div>
            )}

            {activeMission && activeDetailQuery.isLoading && (
              <div className="client-empty">Chargement de la mission...</div>
            )}

            {activeMission && activeDetailQuery.isError && (
              <div className="client-alert">
                Impossible de charger le détail de la mission.
              </div>
            )}

            {activeMission && activeDetailQuery.data?.intervention && (
              <InterventionDetails
                intervention={activeDetailQuery.data.intervention}
                canAddNote
                onAddNote={(content) =>
                  noteMutation.mutateAsync({
                    id: activeMission._id,
                    content,
                  })
                }
              />
            )}
          </section>
        </div>
      )}

      {activeTab === 'position' && (
        <div className="client-sections">
          <section className="client-panel">
            <div className="client-panel-header">
              <div>
                <h2 className="client-panel-title">Disponibilité et position</h2>
                <p className="client-panel-subtitle">
                  Mettez à jour votre statut et votre position géographique.
                </p>
              </div>
            </div>

            <div className="technician-tools">
              <div className="tool-box">
                <h3>Disponibilité</h3>
                <p>
                  Vous êtes actuellement{' '}
                  <strong>{user?.disponible ? 'disponible' : 'indisponible'}</strong>.
                </p>
                {availabilityMessage && (
                  <div className="client-success" role="status">
                    {availabilityMessage}
                  </div>
                )}
                {availabilityError && (
                  <div className="client-alert" role="alert">
                    {availabilityError}
                  </div>
                )}
                <button
                  type="button"
                  className="btn-lime"
                  onClick={handleAvailabilityChange}
                  disabled={availabilityMutation.isPending}
                >
                  {availabilityMutation.isPending
                    ? 'Mise à jour...'
                    : user?.disponible
                      ? 'Passer indisponible'
                      : 'Passer disponible'}
                </button>
              </div>

              <form className="tool-box" onSubmit={handlePositionSubmit}>
                <h3>Position géographique</h3>
                <p>
                  Dernière mise à jour :{' '}
                  {user?.positionUpdatedAt
                    ? new Date(user.positionUpdatedAt).toLocaleString('fr-FR')
                    : 'jamais'}
                </p>
                {positionMessage && (
                  <div className="client-success" role="status">
                    {positionMessage}
                  </div>
                )}
                {positionError && (
                  <div className="client-alert" role="alert">
                    {positionError}
                  </div>
                )}
                <div className="position-grid">
                  <div className="site-field">
                    <label className="site-label" htmlFor="tech-lng">
                      Longitude
                    </label>
                    <input
                      id="tech-lng"
                      type="number"
                      step="any"
                      className="site-input"
                      value={longitude}
                      onChange={(event) => setLongitude(event.target.value)}
                    />
                  </div>
                  <div className="site-field">
                    <label className="site-label" htmlFor="tech-lat">
                      Latitude
                    </label>
                    <input
                      id="tech-lat"
                      type="number"
                      step="any"
                      className="site-input"
                      value={latitude}
                      onChange={(event) => setLatitude(event.target.value)}
                    />
                  </div>
                </div>
                <div className="site-form-actions">
                  <button
                    type="submit"
                    className="btn-lime"
                    disabled={positionMutation.isPending}
                  >
                    {positionMutation.isPending ? 'Enregistrement...' : 'Mettre à jour'}
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={handleUseBrowserPosition}
                  >
                    Utiliser ma position GPS
                  </button>
                </div>
              </form>
            </div>
          </section>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="client-sections">
          <section className="client-panel">
            <div className="client-panel-header">
              <div>
                <h2 className="client-panel-title">Interventions terminées</h2>
                <p className="client-panel-subtitle">
                  Retrouvez les missions que vous avez clôturées.
                </p>
              </div>
              <span className="client-count">{completedInterventions.length}</span>
            </div>

            {completedInterventions.length === 0 && (
              <div className="client-empty">Aucune intervention terminée.</div>
            )}

            <div className="intervention-list">
              {completedInterventions.map((intervention) => (
                <article className="intervention-card" key={intervention._id}>
                  <div>
                    <h3>{intervention.title}</h3>
                    <p>
                      {intervention.site?.name || 'Site'} ·{' '}
                      {intervention.secteur?.label || 'Secteur'}
                    </p>
                  </div>
                  <StatusBadge status={intervention.status} />
                </article>
              ))}
            </div>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}

export default TechnicienDashboard;
