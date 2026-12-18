from app.schemas.guide import GuideStep, GenerateGuideResponse


class GuideService:
    """Generate multi-step project guides for pattern + expansion combinations."""

    @staticmethod
    def generate_guide(
        style: str,
        tempo: int,
        expansion_id: str,
        expansion_name: str,
    ) -> GenerateGuideResponse:
        """
        Generate a 6-step interactive guide for creating a project.

        Args:
            style: Pattern style (techno, house, tech_house, minimal, dnb)
            tempo: Pattern tempo (20-300 BPM)
            expansion_id: Expansion ID (e.g., 'complete-14-bundle')
            expansion_name: Human-readable expansion name

        Returns:
            Guide with 6 steps: Load, Select Kit, Configure, Generate, Fine-tune, Send
        """
        steps = [
            GuideStep(
                step_number=1,
                title="Load Expansion",
                content=f"""<div class="guide-step">
                    <h3>Load {expansion_name}</h3>
                    <ol>
                        <li>Open Maschine on your Mac</li>
                        <li>Go to <strong>Browse</strong> → <strong>Expansions</strong></li>
                        <li>Select <strong>{expansion_name}</strong></li>
                        <li>Click <strong>Load</strong></li>
                    </ol>
                    <p><strong>Load time:</strong> ~2–5 seconds for most expansions</p>
                </div>""",
                action="load_expansion",
                details={
                    "expansion": expansion_name,
                    "expansion_id": expansion_id,
                    "size": "Pre-loaded on your system",
                    "load_time": "~2–5 seconds",
                },
            ),
            GuideStep(
                step_number=2,
                title="Select Kit or Instrument",
                content="""<div class="guide-step">
                    <h3>Choose Your Sound</h3>
                    <ol>
                        <li>In the expansion browser, browse available kits</li>
                        <li>Listen to previews to find one that matches your style</li>
                        <li>Double-click to load the kit into your project</li>
                        <li>The 8 drum pads will now trigger kit sounds</li>
                    </ol>
                    <p><strong>Tip:</strong> Kits with matching genre tags will work best with your pattern style.</p>
                </div>""",
                action="select_kit",
                details={
                    "instruments": "8 drum pads",
                    "preview_available": True,
                },
            ),
            GuideStep(
                step_number=3,
                title="Configure Your Pattern",
                content=f"""<div class="guide-step">
                    <h3>Pattern Settings</h3>
                    <ul>
                        <li><strong>Style:</strong> {style.replace('_', ' ').title()}</li>
                        <li><strong>Tempo:</strong> {tempo} BPM</li>
                        <li><strong>Format:</strong> 8 instruments × 16 steps</li>
                    </ul>
                    <p>These settings are optimized for your selected expansion and will generate a cohesive pattern.</p>
                </div>""",
                action="configure_pattern",
                details={
                    "style": style,
                    "tempo": tempo,
                    "format": "8×16 drum grid",
                },
            ),
            GuideStep(
                step_number=4,
                title="Generate Your Pattern",
                content="""<div class="guide-step">
                    <h3>AI Pattern Generation</h3>
                    <ol>
                        <li>Click the <strong>Generate</strong> button in Maschine Agent</li>
                        <li>Wait ~1–2 seconds for pattern computation</li>
                        <li>The 16-step pattern will be generated with velocity and timing variation</li>
                        <li>Pattern is instantly playable on your hardware or software</li>
                    </ol>
                    <p><strong>Generation time:</strong> < 2 seconds | <strong>Format:</strong> MIDI velocity 0–127</p>
                </div>""",
                action="generate_pattern",
                details={
                    "computation_time": "< 2 seconds",
                    "output_format": "MIDI (0–127 velocity)",
                    "playable_immediately": True,
                },
            ),
            GuideStep(
                step_number=5,
                title="Fine-tune Velocities (Optional)",
                content="""<div class="guide-step">
                    <h3>Personalize Your Sound</h3>
                    <p>The generated pattern can be tweaked directly in Maschine:</p>
                    <ol>
                        <li>Use <strong>pad velocity</strong> editor to adjust individual hit strength</li>
                        <li>Swing time controls for groove adjustment</li>
                        <li>Mute/solo instruments to isolate elements</li>
                        <li>Adjust sample start/end points for timbre variation</li>
                    </ol>
                    <p><strong>Tips:</strong> Start with the generated pattern, then layer additional instruments.</p>
                </div>""",
                action="fine_tune",
                details={
                    "tools": "Velocity editor, swing, sample start/end",
                    "optional": True,
                },
            ),
            GuideStep(
                step_number=6,
                title="Send to Device",
                content="""<div class="guide-step">
                    <h3>Export & Hardware Integration</h3>
                    <ol>
                        <li>Use <strong>Send to Maschine</strong> in Maschine Agent (MIDI export)</li>
                        <li>Pattern is transferred to your Maschine MK3, Maschine+, or other MIDI device</li>
                        <li>Start playing and recording your arrangement</li>
                        <li>Optionally export as MIDI file for DAW integration</li>
                    </ol>
                    <p><strong>Send time:</strong> < 100ms | <strong>Formats:</strong> MIDI hardware, file export</p>
                </div>""",
                action="send_to_device",
                details={
                    "transfer_time": "< 100ms",
                    "supported_devices": ["Maschine MK3", "Maschine+", "MIDI devices"],
                    "export_formats": ["MIDI hardware", "File"],
                },
            ),
        ]

        return GenerateGuideResponse(
            steps=steps,
            total_steps=6,
            metadata={
                "style": style,
                "tempo": tempo,
                "expansion_id": expansion_id,
                "expansion_name": expansion_name,
            },
        )
