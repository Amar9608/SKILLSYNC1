import React from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { FiArrowUpRight, FiCheck, FiCode, FiLayers, FiUsers } from "react-icons/fi";
import "./AuthLayout.css";

function AuthLayout({ children }) {
  const reduceMotion = useReducedMotion();

  return (
    <main className="auth-shell">
      <section className="auth-card" aria-label="SkillSync account access">
        <aside className="auth-story" aria-label="About SkillSync">
          <div className="auth-story-top">
            <Link className="auth-brand" to="/" aria-label="SkillSync home">
              <span className="auth-brand-mark">
                <FiLayers aria-hidden="true" />
              </span>
              <span>
                Skill<span>Sync</span>
              </span>
            </Link>
            <span className="auth-edition">PROJECT STUDIO</span>
          </div>

          <div className="auth-story-content">
            <p className="auth-story-title">
              Good work grows
              <br />
              <span>in sync.</span>
            </p>
            <p>
              Plan your next project, share what you know, and find the people who make the work
              better.
            </p>

            <motion.figure
              className="auth-illustration"
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.55,
                delay: reduceMotion ? 0 : 0.12,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <div className="auth-workspace" aria-hidden="true">
                <div className="auth-workspace-lines">
                  <span />
                  <span />
                </div>
                <div className="auth-project-sheet">
                  <div className="auth-sheet-top">
                    <span className="auth-sheet-status">
                      <span />
                      SHARED PROJECT
                    </span>
                    <FiArrowUpRight aria-hidden="true" />
                  </div>
                  <p className="auth-sheet-title">From first sketch to shipped work.</p>
                  <div className="auth-project-steps">
                    <span className="is-complete">
                      <FiCheck aria-hidden="true" />
                    </span>
                    <i />
                    <span className="is-current">
                      <FiCode aria-hidden="true" />
                    </span>
                    <i />
                    <span>
                      <FiArrowUpRight aria-hidden="true" />
                    </span>
                  </div>
                  <div className="auth-sheet-footer">
                    <span>PLAN&nbsp; · &nbsp;BUILD&nbsp; · &nbsp;SHARE</span>
                    <span className="auth-collaborators">
                      <span>
                        <FiCode aria-hidden="true" />
                      </span>
                      <span>
                        <FiLayers aria-hidden="true" />
                      </span>
                      <span>
                        <FiUsers aria-hidden="true" />
                      </span>
                    </span>
                  </div>
                </div>
                <div className="auth-skill-note">
                  <span className="auth-skill-note-icon">
                    <FiUsers aria-hidden="true" />
                  </span>
                  <span>
                    <strong>Different strengths.</strong>
                    <small>One shared direction.</small>
                  </span>
                  <FiArrowUpRight aria-hidden="true" />
                </div>
              </div>
              <figcaption>
                Illustrative workspace · projects, skills, and people together
              </figcaption>
            </motion.figure>

            <div className="auth-story-foot">
              <span>
                <FiLayers aria-hidden="true" /> Projects
              </span>
              <span>
                <FiUsers aria-hidden="true" /> People
              </span>
              <span>
                <FiCheck aria-hidden="true" /> Progress
              </span>
            </div>
          </div>

          <p className="auth-story-note">A clearer way to build together.</p>
        </aside>

        <section className="auth-form-side">
          <div className="auth-mobile-brand">
            <span className="auth-brand-mark">
              <FiLayers aria-hidden="true" />
            </span>
            <span>
              Skill<span>Sync</span>
            </span>
          </div>
          <div className="auth-form-wrap">{children}</div>
        </section>
      </section>
    </main>
  );
}

export default AuthLayout;
