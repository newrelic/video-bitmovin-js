import nrvideo, { getRegisteredHarvester } from '@newrelic/video-core';
import { version } from '../package.json';
import { BitmovinAdTracker } from './ads';

export default class BitmovinTracker extends nrvideo.VideoTracker {
  constructor(player, options) {
    super(player, options);
    this._trackerReadySent = false;
    this._lastRenditionBitrate = undefined;
    nrvideo.Core.addTracker(this, options);
  }

  getTrackerName() {
    return 'bitmovin';
  }

  // Browser harvester registered by @newrelic/video-core (root and /browser entries).
  // Without this, setHarvestInterval() is ignored and QoE drain wiring on start/end is skipped.
  getHarvester() {
    return getRegisteredHarvester('Browser');
  }

  getTrackerVersion() {
    return version;
  }

  getPlayerName() {
    return 'Bitmovin';
  }

  getInstrumentationProvider() {
    return 'New Relic';
  }

  getInstrumentationName() {
    return this.getPlayerName();
  }

  getInstrumentationVersion() {
    return this.getPlayerVersion();
  }

  getPlayhead() {
    return this.player.getCurrentTime();
  }

  getDuration() {
    return this.player.getDuration();
  }

  isLive() {
    return this.player.isLive();
  }

  // getVideoQuality() returns the *selected* quality, which under ABR is
  // { id: 'auto', bitrate: null }. getPlaybackVideoData() is the rendition actually playing;
  // it is still empty when 'playing' fires (CONTENT_START), so fall back to the rendition
  // being downloaded, which is the one about to play.
  getPlayingVideoQuality() {
    const playing = this.player.getPlaybackVideoData && this.player.getPlaybackVideoData();
    if (playing && playing.bitrate) return playing;
    const downloading = this.player.getDownloadedVideoData && this.player.getDownloadedVideoData();
    if (downloading && downloading.bitrate) return downloading;
    return this.player.getVideoQuality();
  }

  getRenditionBitrate() {
    let qty = this.getPlayingVideoQuality();

    if (qty) {
      return qty.bitrate;
    }
  }

  // video-core 4.0.0 computed contentBitrate/adBitrate as getBitrate() || getWebkitBitrate() ||
  // getRenditionBitrate() - since this tracker overrode only getRenditionBitrate(), that fallback
  // chain is what actually populated contentBitrate/adBitrate all along (getWebkitBitrate() reads
  // this.tag, which this tracker never sets; it uses this.player instead). video-core 5.x removed
  // the fallback chain in favor of getBitrate() alone, and also moved contentManifestBitrate and
  // getRenditionShift()'s up/down detection onto a new getManifestBitrate() method. Overriding both
  // here keeps the existing signal flowing instead of silently reporting 0.
  getBitrate() {
    return this.getRenditionBitrate();
  }

  getManifestBitrate() {
    return this.getRenditionBitrate();
  }

  getRenditionName() {
    let qty = this.getPlayingVideoQuality();
    if (qty) {
      return qty.label;
    }
  }

  getRenditionWidth() {
    let qty = this.getPlayingVideoQuality();
    if (qty) {
      return qty.width;
    }
  }

  getRenditionHeight() {
    let qty = this.getPlayingVideoQuality();
    if (qty) {
      return qty.height;
    }
  }

  getSrc() {
    let source = this.player.getSource();
    let streamType = this.player.getStreamType();

    if (!source) return 'unknown';

    if (streamType in source) {
      return source[streamType];
    } else {
      return 'unknown';
    }
  }

  getPlayerVersion() {
    return this.player.version;
  }

  isMuted() {
    return this.player.isMuted();
  }

  getPlayrate() {
    return this.player.getPlaybackSpeed();
  }

  isAutoplayed() {
    let config = this.player.getConfig();
    if (config) {
      return config.autoplay;
    }
  }

  getPreload() {
    return null;
  }

  getLanguage() {
    let audio = this.player.getAudio();
    if (audio) {
      return audio.lang;
    }
  }

  registerListeners() {
    //NOTE: event that are too verbose are commented out.
    nrvideo.Log.debugCommonVideoEvents(this.player, [
      null,
      'adbreakfinished',
      'adbreakstarted',
      'adclicked',
      'aderror',
      'adfinished',
      'adinteraction',
      'adlinearitychanged',
      'admanifestloaded',
      'adquartile',
      'adskipped',
      'adstarted',
      'airplayavailable',
      'airplaychanged',
      'aspectratiochanged',
      //ev.AudioAdaptation,
      'audioadded',
      'audiochanged',
      'audiodownloadqualitychange',
      'audiodownloadqualitychanged',
      'audioplaybackqualitychanged',
      'audioqualityadded',
      'audioqualitychanged',
      'audioqualityremoved',
      'audioremoved',
      'castavailable',
      'caststart',
      'caststarted',
      'caststopped',
      'castwaitingfordevice',
      'cueenter',
      'cueexit',
      'cueparsed',
      'cueupdate',
      'dvrwindowexceeded',
      'destroy',
      //ev.DownloadFinished,
      'drmlicenseadded',
      'durationchanged',
      'error',
      'latencymodechanged',
      'licensevalidated',
      'metadata',
      'metadatachanged',
      'metadataparsed',
      'moduleready',
      'muted',
      'overlayadstarted',
      'paused',
      'periodswitch',
      'periodswitched',
      'play',
      'playbackfinished',
      'playbackspeedchanged',
      'playerresized',
      'playing',
      'ready',
      'seek',
      'seeked',
      'segmentplayback',
      //ev.SegmentRequestFinished,
      'showairplaytargetpicker',
      'sourceloaded',
      'sourceunloaded',
      'stallended',
      'stallstarted',
      'subtitleadded',
      'subtitledisable',
      'subtitledisabled',
      'subtitleenable',
      'subtitleenabled',
      'subtitleremoved',
      'targetlatencychanged',
      //ev.TimeChanged,
      'timeshift',
      'timeshifted',
      'unmuted',
      'vrstereochanged',
      'vrviewingdirectionchange',
      'vrviewingdirectionchanged',
      //ev.VideoAdaptation,
      'videodownloadqualitychange',
      'videodownloadqualitychanged',
      'videoplaybackqualitychanged',
      'videoqualityadded',
      'videoqualitychanged',
      'videoqualityremoved',
      'viewmodechanged',
      'volumechanged',
      'warning',
    ]);

    // BIND LISTENER METHODS
    this.onDownload = this.onDownload.bind(this);
    this.onReady = this.onReady.bind(this);
    this.onPlay = this.onPlay.bind(this);
    this.onPlaying = this.onPlaying.bind(this);
    this.onPaused = this.onPaused.bind(this);
    this.onFinish = this.onFinish.bind(this);
    this.onError = this.onError.bind(this);
    this.onSeek = this.onSeek.bind(this);
    this.onSeeked = this.onSeeked.bind(this);
    this.onStallStart = this.onStallStart.bind(this);
    this.onStallEnded = this.onStallEnded.bind(this);
    this.onSegmentPlayback = this.onSegmentPlayback.bind(this);
    this.onQualityChange = this.onQualityChange.bind(this);

    this.player.on('sourceloaded', this.onDownload);
    this.player.on('ready', this.onReady);
    this.player.on('play', this.onPlay);
    this.player.on('playing', this.onPlaying);
    this.player.on('paused', this.onPaused);
    this.player.on('playbackfinished', this.onFinish);
    this.player.on('error', this.onError);
    this.player.on('seek', this.onSeek);
    this.player.on('seeked', this.onSeeked);
    this.player.on('stallstarted', this.onStallStart);
    this.player.on('stallended', this.onStallEnded);
    this.player.on('segmentplayback', this.onSegmentPlayback);
    // NOTE: In Bitmovin v7 the event was ON_VIDEO_QUALITY_CHANGED, not sure if it translated to VideoPlaybackQualityChanged or VideoDownloadQualityChanged
    this.player.on('videoplaybackqualitychanged', this.onQualityChange);
  }

  unregisterListeners() {
    this.player.off('sourceloaded', this.onDownload);
    this.player.off('ready', this.onReady);
    this.player.off('play', this.onPlay);
    this.player.off('playing', this.onPlaying);
    this.player.off('paused', this.onPaused);
    this.player.off('playbackfinished', this.onFinish);
    this.player.off('error', this.onError);
    this.player.off('seek', this.onSeek);
    this.player.off('seeked', this.onSeeked);
    this.player.off('stallstarted', this.onStallStart);
    this.player.off('stallended', this.onStallEnded);
    this.player.off('segmentplayback', this.onSegmentPlayback);
    // NOTE: In Bitmovin v7 the event was ON_VIDEO_QUALITY_CHANGED, not sure if it translated to VideoPlaybackQualityChanged or VideoDownloadQualityChanged
    this.player.off('videoplaybackqualitychanged', this.onQualityChange);
  }

  onDownload(e) {
    this.sendDownload({ state: e.type });
  }

  onReady() {
    if (!this._trackerReadySent) {
      this.sendPlayerReady();
      this._trackerReadySent = true;
    }

    if (!this.adsTracker) {
      this.setAdsTracker(new BitmovinAdTracker(this.player));
    }
  }

  onPlay() {
    this.sendRequest();
    this.sendResume();
  }

  onPlaying() {
    this.sendStart();
  }

  onPaused() {
    this.sendPause();
  }

  onFinish() {
    this.sendEnd();
  }

  onError(e) {
    this.sendError({
      errorCode: e?.code,
      errorName: e?.name,
      errorMessage: e?.message,
    });
  }

  onSeek() {
    this.sendSeekStart();
  }

  onSeeked() {
    if (this.player.getStreamType() === 'progressive') {
      this.sendSeekEnd();
    }
  }

  onStallStart() {
    if (!this.state.isSeeking) {
      this.sendBufferStart();
    }
  }

  onStallEnded() {
    if (this.player.getStreamType() === 'progressive') {
      this.sendBufferEnd();
    }
  }

  onSegmentPlayback() {
    this.sendBufferEnd();
    this.sendSeekEnd();
  }

  onQualityChange() {
    // video-core 5.x no longer computes the up/down shift itself (getRenditionShift() is never
    // called internally anymore) - it expects the caller to pass oldBitrate/newBitrate explicitly.
    // Without this, every rendition-change event would silently stop reporting `shift` entirely.
    const newBitrate = this.getRenditionBitrate();
    this.sendRenditionChanged({ oldBitrate: this._lastRenditionBitrate, newBitrate });
    this._lastRenditionBitrate = newBitrate;
  }
}
